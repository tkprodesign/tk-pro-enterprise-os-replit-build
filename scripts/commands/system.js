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

// ─── Exports ───────────────────────────────────────────────

module.exports = {
  ping:     cmdPing,
  status:   cmdStatus,
  describe: cmdDescribe,
  health:   cmdHealth
};
