/**
 * ============================================================
 * TK Pro Enterprise OS — CLI Commands: System
 * ============================================================
 */

"use strict";

const https  = require("https");
const http   = require("http");
const url    = require("url");
const path   = require("path");
const fs     = require("fs");

// ─── Config loader ─────────────────────────────────────────

function loadConfig() {
  const cfgPath = path.join(process.cwd(), ".tk-config.json");
  if (!fs.existsSync(cfgPath)) return {};
  return JSON.parse(fs.readFileSync(cfgPath, "utf8"));
}

// ─── HTTP helper ───────────────────────────────────────────

function apiRequest(method, action, data = {}) {
  return new Promise((resolve, reject) => {
    const cfg = loadConfig();

    const workerUrl = cfg.workerUrl || process.env.TKPRO_WORKER_URL;
    const apiKey    = cfg.apiKey    || process.env.TKPRO_API_KEY;

    if (!workerUrl) {
      return reject(new Error(
        "Worker URL not configured. Set TKPRO_WORKER_URL env var or add it to .tk-config.json"
      ));
    }

    const parsed = new url.URL(workerUrl);
    const isHttps = parsed.protocol === "https:";
    const lib   = isHttps ? https : http;

    let body = null;
    let path_ = parsed.pathname;

    if (method === "GET") {
      parsed.searchParams.set("action", action);
      Object.entries(data).forEach(([k,v]) => parsed.searchParams.set(k, v));
      path_ = parsed.pathname + "?" + parsed.searchParams.toString();
    } else {
      body = JSON.stringify({ action, data });
    }

    const options = {
      hostname: parsed.hostname,
      port:     parsed.port || (isHttps ? 443 : 80),
      path:     path_,
      method,
      headers: {
        "Content-Type": "application/json",
        "X-API-Key":    apiKey || ""
      }
    };

    const req = lib.request(options, res => {
      let raw = "";
      res.on("data", chunk => { raw += chunk; });
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(raw) });
        } catch (_) {
          resolve({ status: res.statusCode, body: raw });
        }
      });
    });

    req.on("error", reject);
    if (body) req.write(body);
    req.end();
  });
}

// ─── Formatters ────────────────────────────────────────────

function ok(label, value) {
  console.log(`  ✓  ${label.padEnd(20)} ${value}`);
}

function warn(label, value) {
  console.log(`  !  ${label.padEnd(20)} ${value}`);
}

function fail(label, value) {
  console.log(`  ✗  ${label.padEnd(20)} ${value}`);
}

function section(title) {
  console.log(`\n  ${title}`);
  console.log("  " + "─".repeat(title.length));
}

// ─── Commands ──────────────────────────────────────────────

async function cmdPing() {
  console.log("\n  Pinging TK Pro Enterprise OS…\n");
  const { status, body } = await apiRequest("GET", "ping");
  if (body.status === "success") {
    ok("Status",  body.data.project);
    ok("Version", body.data.version);
    ok("HTTP",    status);
    ok("Message", body.message);
  } else {
    console.error(`  ✗ ${body.message}`);
  }
  console.log();
}
cmdPing.description = "Ping the running OS to verify connectivity";

async function cmdStatus() {
  console.log("\n  TK Pro Enterprise OS — Status\n");

  const cfg = loadConfig();
  ok("Worker URL", cfg.workerUrl || process.env.TKPRO_WORKER_URL || "(not configured)");
  ok("API Key",    cfg.apiKey    || process.env.TKPRO_API_KEY    ? "***configured***" : "(not configured)");

  const cfgPath = path.join(process.cwd(), ".tk-config.json");
  ok("Config file", fs.existsSync(cfgPath) ? ".tk-config.json ✓" : "not found");
  console.log();
}
cmdStatus.description = "Show local CLI configuration status";

async function cmdDescribe() {
  console.log("\n  Fetching OS service description…\n");

  const { body } = await apiRequest("POST", "system.describe");

  if (body.status !== "success") {
    console.error(`  ✗ ${body.message}`);
    return;
  }

  const d = body.data;
  section("OS Info");
  ok("Project", d.project);
  ok("Version", d.version);
  ok("API",     d.api);

  section("Services");
  (d.services || []).forEach(s => {
    console.log(`    ${s.name.padEnd(14)} v${s.version}  — ${s.description}`);
    (s.actions || []).forEach(a => {
      console.log(`      • ${a.name}`);
    });
  });

  section("Actions");
  (d.actions || []).forEach(a => {
    console.log(`    ${a}`);
  });

  console.log();
}
cmdDescribe.description = "Show all registered services and available actions";

async function cmdHealth() {
  console.log("\n  Checking system health…\n");
  const { body } = await apiRequest("POST", "system.health");
  if (body.status === "success") {
    ok("Status",    body.data.status);
    ok("Version",   body.data.version);
    ok("Timestamp", body.data.timestamp);
  } else {
    console.error(`  ✗ ${body.message}`);
  }
  console.log();
}
cmdHealth.description = "Run a health check against the running OS";


async function cmdDoctor() {
  console.log("\n  TK Pro Enterprise OS — Launch Doctor\n");

  const cfg = loadConfig();
  const workerUrl = cfg.workerUrl || process.env.TKPRO_WORKER_URL;
  const apiKey = cfg.apiKey || process.env.TKPRO_API_KEY;
  const openApiPath = path.join(process.cwd(), "docs", "openapi.yaml");
  const nodeMajor = Number(process.versions.node.split(".")[0]);

  if (nodeMajor >= 18) {
    ok("Node.js", process.versions.node);
  } else {
    fail("Node.js", `${process.versions.node} (Node.js >= 18 required)`);
  }

  if (fs.existsSync(openApiPath)) {
    const openapi = fs.readFileSync(openApiPath, "utf8");
    ok("OpenAPI", "docs/openapi.yaml present");

    if (openapi.includes("YOUR_WORKER_SUBDOMAIN")) {
      warn("OpenAPI server", "placeholder URL must be replaced before GPT import");
    } else {
      ok("OpenAPI server", "custom Worker URL configured");
    }
  } else {
    fail("OpenAPI", "docs/openapi.yaml missing");
  }

  workerUrl ? ok("Worker URL", workerUrl) : warn("Worker URL", "set TKPRO_WORKER_URL or .tk-config.json");
  apiKey ? ok("API key", "***configured***") : warn("API key", "set TKPRO_API_KEY or .tk-config.json");

  if (workerUrl && apiKey) {
    try {
      const { status, body } = await apiRequest("POST", "system.health");
      if (status === 200 && body.status === "success") {
        ok("Live health", body.data.status);
      } else {
        fail("Live health", body.message || `HTTP ${status}`);
      }
    } catch (err) {
      fail("Live health", err.message);
    }
  } else {
    warn("Live health", "skipped until Worker URL and API key are configured");
  }

  console.log("\n  Manual production checks:");
  console.log("    • Cloudflare secret INTERNAL_SECRET is set");
  console.log("    • Apps Script Script Property INTERNAL_SECRET matches Cloudflare");
  console.log("    • Apps Script deployment URL is current in APPS_SCRIPT_URL");
  console.log("    • GPT Actions imported docs/openapi.yaml with the real Worker URL\n");
}
cmdDoctor.description = "Run launch readiness checks for GPT Action deployment";

// ─── Exports ───────────────────────────────────────────────

module.exports = {
  ping:     cmdPing,
  status:   cmdStatus,
  describe: cmdDescribe,
  health:   cmdHealth,
  doctor:   cmdDoctor
};
