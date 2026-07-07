/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.1
 * File: Auth.gs
 * ============================================================
 *
 * Authentication layer for incoming requests.
 *
 * Security model (defence in depth):
 *
 *   Layer 1 — Cloudflare Worker validates X-API-Key before
 *             any request reaches Apps Script.
 *
 *   Layer 2 — Worker injects an INTERNAL_SECRET field into
 *             every forwarded request body. Auth.validate()
 *             checks this secret against the value stored in
 *             Script Properties, so requests that bypass the
 *             Worker and arrive at the Apps Script URL directly
 *             are rejected.
 *
 * Setup:
 *   In the Apps Script editor → Project Settings → Script Properties,
 *   add a property named INTERNAL_SECRET with the same value you
 *   configure in the Cloudflare Worker (wrangler secret put INTERNAL_SECRET).
 *
 *   If INTERNAL_SECRET is not configured in Script Properties and
 *   CONFIG.REQUIRE_INTERNAL_SECRET is true, requests fail closed. This
 *   keeps direct Apps Script URL access blocked in production.
 */

const Auth = {

  /**
   * Validates an incoming request.
   * Throws on auth failure; returns true on success.
   *
   * @param {Object} request
   * @returns {boolean}
   */
  validate(request = {}) {

    LoggerService.info("Auth.validate()", { action: request.action });

    const secret = _getExpectedSecret();

    if (secret) {
      const provided = request._secret || "";
      if (provided !== secret) {
        LoggerService.error("Auth.validate(): invalid internal secret");
        throw new Error("Unauthorized: invalid internal secret.");
      }
    } else if (CONFIG.REQUIRE_INTERNAL_SECRET) {
      LoggerService.error("Auth.validate(): INTERNAL_SECRET not set in Script Properties");
      throw new Error("Unauthorized: internal secret is not configured.");
    } else {
      // Development-only open mode. Do not use for production deployments.
      LoggerService.warning(
        "Auth.validate(): INTERNAL_SECRET not set in Script Properties. " +
        "Open auth mode is enabled; do not use this in production."
      );
    }

    return true;
  }

};

// ─── Private ─────────────────────────────────────────────────

function _getExpectedSecret() {
  try {
    return PropertiesService.getScriptProperties().getProperty("INTERNAL_SECRET") || "";
  } catch (_) {
    return "";
  }
}
