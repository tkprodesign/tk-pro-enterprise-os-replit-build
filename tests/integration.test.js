#!/usr/bin/env node
/**
 * Live integration tests for the deployed TK Pro Enterprise OS gateway.
 *
 * These tests are intentionally skipped unless TKPRO_WORKER_URL and
 * TKPRO_API_KEY are configured. They verify the production request path:
 * Cloudflare Worker -> Apps Script -> Router -> ServiceRegistry -> Services.
 */

"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");

const workerUrl = process.env.TKPRO_WORKER_URL;
const apiKey = process.env.TKPRO_API_KEY;
const hasLiveConfig = Boolean(workerUrl && apiKey);

function endpoint() {
  assert.ok(workerUrl, "TKPRO_WORKER_URL must be set for live integration tests");
  return new URL(workerUrl);
}

async function invoke(action, data = {}, key = apiKey) {
  const response = await fetch(endpoint(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": key || ""
    },
    body: JSON.stringify({ action, data })
  });

  const body = await response.json();
  return { response, body };
}

test("live worker rejects requests without API key", { skip: !workerUrl }, async () => {
  const { response, body } = await invoke("system.health", {}, "");

  assert.equal(response.status, 401);
  assert.equal(body.status, "error");
});

test("live worker ping succeeds", { skip: !hasLiveConfig }, async () => {
  const { response, body } = await invoke("ping");

  assert.equal(response.status, 200);
  assert.equal(body.status, "success");
  assert.ok(body.data.project);
});

test("live system.health succeeds", { skip: !hasLiveConfig }, async () => {
  const { response, body } = await invoke("system.health");

  assert.equal(response.status, 200);
  assert.equal(body.status, "success");
  assert.equal(body.data.status, "ok");
});

test("live system.describe exposes registered services and actions", { skip: !hasLiveConfig }, async () => {
  const { response, body } = await invoke("system.describe");

  assert.equal(response.status, 200);
  assert.equal(body.status, "success");
  assert.ok(Array.isArray(body.data.services));
  assert.ok(Array.isArray(body.data.actions));
  assert.ok(body.data.actions.includes("system.health"));
  assert.ok(body.data.actions.includes("drive.list"));
});
