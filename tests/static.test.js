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
