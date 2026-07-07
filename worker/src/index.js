/**
 * ============================================================
 * TK Pro Enterprise OS — Cloudflare Worker
 * Version: 0.4.1
 * File: worker/src/index.js
 * ============================================================
 *
 * Secure gateway between API clients (ChatGPT / GPT Actions)
 * and the Google Apps Script backend.
 *
 * Responsibilities:
 *   1. Enforce API key authentication (X-API-Key header)
 *   2. Inject INTERNAL_SECRET into every forwarded request so
 *      the Apps Script backend can reject direct-access attempts
 *   3. Add CORS headers for browser / GPT Action clients
 *   4. Forward GET and POST requests to Apps Script
 *   5. Normalise errors into the OS envelope format
 *
 * Required environment variables (wrangler secret put <name>):
 *   TKPRO_API_KEY       — shared API key for client authentication
 *   APPS_SCRIPT_URL     — deployed Apps Script web app URL
 *   INTERNAL_SECRET     — shared secret injected into every request
 *                         (must match INTERNAL_SECRET in Script Properties)
 */

export default {
  async fetch(request, env) {

    // ── CORS pre-flight ──────────────────────────────────────
    if (request.method === "OPTIONS") {
      return corsResponse();
    }

    // ── Authentication ───────────────────────────────────────
    const apiKey = request.headers.get("X-API-Key");

    if (!apiKey || apiKey !== env.TKPRO_API_KEY) {
      return errorResponse(401, "Unauthorized", "Missing or invalid X-API-Key.");
    }

    // ── Apps Script URL ──────────────────────────────────────
    const APPS_SCRIPT_URL = env.APPS_SCRIPT_URL;

    if (!APPS_SCRIPT_URL) {
      return errorResponse(500, "Configuration error", "APPS_SCRIPT_URL is not configured.");
    }

    // ── Build upstream request ───────────────────────────────
    try {
      const method = request.method.toUpperCase();
      const internalSecret = env.INTERNAL_SECRET || "";

      let targetUrl = APPS_SCRIPT_URL;
      let body      = undefined;

      if (method === "GET") {
        // Forward query string params; inject _secret as query param
        const incoming = new URL(request.url);
        const target   = new URL(APPS_SCRIPT_URL);

        incoming.searchParams.forEach((value, key) => {
          target.searchParams.set(key, value);
        });

        if (internalSecret) {
          target.searchParams.set("_secret", internalSecret);
        }

        targetUrl = target.toString();

      } else if (method === "POST") {
        // Inject _secret into the POST body
        let parsed = {};
        const raw  = await request.text();

        try {
          parsed = JSON.parse(raw);
        } catch (_) {
          return errorResponse(400, "Bad Request", "Request body must be valid JSON.");
        }

        if (internalSecret) {
          parsed._secret = internalSecret;
        }

        body = JSON.stringify(parsed);
      }

      const upstream = await fetch(targetUrl, {
        method,
        headers: { "Content-Type": "application/json" },
        body,
        redirect: "follow"
      });

      const text = await upstream.text();

      return new Response(text, {
        status:  upstream.status,
        headers: corsHeaders({ "Content-Type": "application/json" })
      });

    } catch (err) {
      return errorResponse(502, "Gateway error", err.message);
    }
  }
};

// ─── Helpers ─────────────────────────────────────────────────

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin":  "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-API-Key",
    ...extra
  };
}

function corsResponse() {
  return new Response(null, {
    status:  204,
    headers: corsHeaders()
  });
}

function errorResponse(code, message, detail = null) {
  const body = JSON.stringify({
    status:    "error",
    code,
    message,
    data:      detail ? { detail } : null,
    timestamp: new Date().toISOString()
  });

  return new Response(body, {
    status:  code,
    headers: corsHeaders({ "Content-Type": "application/json" })
  });
}
