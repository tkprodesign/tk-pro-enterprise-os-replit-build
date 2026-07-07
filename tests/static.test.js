#!/usr/bin/env node
/**
 * Static contract tests for TK Pro Enterprise OS.
 *
 * These tests run in Node without Google Apps Script services. They validate
 * the architectural contracts that keep the backend self-describing:
 * service registration, manifest action declarations, and ACTIONS constants.
 */

"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.join(__dirname, "..");
const backend = path.join(root, "backend");

const serviceFiles = [
  "Systems.gs",
  "Drive.gs",
  "Docs.gs",
  "Sheets.gs",
  "Gmail.gs",
  "Calendar.gs",
  "Forms.gs"
];

function readBackend(file) {
  return fs.readFileSync(path.join(backend, file), "utf8");
}

function extractActionConstants() {
  const source = readBackend("Constants.gs");
  const matches = [...source.matchAll(/\b[A-Z][A-Z0-9_]*:\s*"([a-z][a-zA-Z0-9]*(?:\.[a-z][a-zA-Z0-9]*)?)"/g)];
  return new Set(matches.map((match) => match[1]));
}

function extractManifestActions(source) {
  return [...source.matchAll(/name:\s*"([a-z][a-zA-Z0-9]*(?:\.[a-z][a-zA-Z0-9]*)?)"/g)]
    .map((match) => match[1])
    .filter((name) => name.includes(".") || name === "ping");
}

test("ServiceRegistry registers each v1 Google Workspace service", () => {
  const registry = readBackend("ServiceRegistry.gs");
  ["System", "Drive", "Docs", "Sheets", "Gmail", "Calendar", "Forms"].forEach((service) => {
    assert.match(registry, new RegExp(`this\\._register\\(${service}\\)`), `${service} must be registered`);
  });
});

test("every service manifest action has a matching ACTIONS constant", () => {
  const constants = extractActionConstants();
  const missing = [];

  serviceFiles.forEach((file) => {
    const source = readBackend(file);
    extractManifestActions(source).forEach((action) => {
      if (!constants.has(action)) {
        missing.push(`${file}: ${action}`);
      }
    });
  });

  assert.deepEqual(missing, []);
});

test("manifest actions are unique across registered services", () => {
  const owners = new Map();
  const duplicates = [];

  serviceFiles.forEach((file) => {
    const source = readBackend(file);
    extractManifestActions(source).forEach((action) => {
      if (owners.has(action)) {
        duplicates.push(`${action} (${owners.get(action)} and ${file})`);
      }
      owners.set(action, file);
    });
  });

  assert.deepEqual(duplicates, []);
});

test("command manifest points to implemented CLI commands", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "tk.commands.json"), "utf8"));
  const commandSources = fs.readdirSync(path.join(root, "scripts", "commands"))
    .filter((file) => file.endsWith(".js"))
    .map((file) => fs.readFileSync(path.join(root, "scripts", "commands", file), "utf8"))
    .join("\n");

  const exportedCommands = new Set(
    [...commandSources.matchAll(/module\.exports\s*=\s*\{([\s\S]*?)\};/g)]
      .flatMap((match) => [...match[1].matchAll(/(?:\b|")([a-z][a-z0-9]*(?:\.[a-z][a-z0-9]*)?)(?:\b|")\s*:/g)])
      .map((match) => match[1])
  );

  const missing = manifest.groups.flatMap((group) => group.commands || [])
    .filter((command) => !exportedCommands.has(command));

  assert.deepEqual(missing, []);
});


test("GET request normalization preserves internal secret outside data", () => {
  const source = readBackend("Main.gs");

  assert.match(source, /const secret = params\._secret \|\| "";/);
  assert.match(source, /delete data\._secret;/);
  assert.match(source, /const request = \{ action, data, _secret: secret, _requestId: requestId \};/);
});


test("Worker fails closed when INTERNAL_SECRET is missing", () => {
  const source = fs.readFileSync(path.join(root, "worker", "src", "index.js"), "utf8");

  assert.match(source, /const internalSecret = env\.INTERNAL_SECRET;/);
  assert.match(source, /INTERNAL_SECRET is not configured\./);
  assert.doesNotMatch(source, /env\.INTERNAL_SECRET \|\| ""/);
});


test("OpenAPI action enum covers every ACTIONS constant", () => {
  const constants = new Set([...extractActionConstants()].filter((action) => action === "ping" || action.includes(".")));
  const openapi = fs.readFileSync(path.join(root, "docs", "openapi.yaml"), "utf8");
  const enumValues = new Set(
    [...openapi.matchAll(/^        - ([a-z][a-zA-Z0-9]*(?:\.[a-z][a-zA-Z0-9]*)?)$/gm)]
      .map((match) => match[1])
  );

  const missing = [...constants].filter((action) => !enumValues.has(action));
  assert.deepEqual(missing, []);
});


test("Apps Script auth is configured to fail closed without INTERNAL_SECRET", () => {
  const config = readBackend("Config.gs");
  const auth = readBackend("Auth.gs");

  assert.match(config, /REQUIRE_INTERNAL_SECRET:\s*true/);
  assert.match(auth, /Unauthorized: internal secret is not configured\./);
  assert.match(auth, /CONFIG\.REQUIRE_INTERNAL_SECRET/);
});


test("Worker has a default per-minute rate limiter", () => {
  const source = fs.readFileSync(path.join(root, "worker", "src", "index.js"), "utf8");

  assert.match(source, /RATE_LIMIT_WINDOW_MS/);
  assert.match(source, /RATE_LIMIT_PER_MINUTE \|\| 60/);
  assert.match(source, /Too Many Requests/);
  assert.match(source, /enforceRateLimit\(request, env\)/);
});


test("Worker propagates request IDs to Apps Script and responses", () => {
  const worker = fs.readFileSync(path.join(root, "worker", "src", "index.js"), "utf8");
  const main = readBackend("Main.gs");
  const router = readBackend("Router.gs");

  assert.match(worker, /getRequestId\(request\)/);
  assert.match(worker, /target\.searchParams\.set\("_requestId", requestId\)/);
  assert.match(worker, /parsed\._requestId = requestId/);
  assert.match(worker, /"X-Request-ID": requestId/);
  assert.match(main, /_requestId: requestId/);
  assert.match(router, /requestId/);
});


test("Router enforces central action safety policy", () => {
  const router = readBackend("Router.gs");
  const policy = readBackend("ActionPolicy.gs");

  assert.match(router, /ActionPolicy\.enforce\(action, data\)/);
  assert.match(policy, /requiresConfirmation:\s*true/);
  assert.match(policy, /data\.confirm !== true/);
  assert.match(policy, /HTTP\.CONFLICT/);
});
