#!/usr/bin/env node
/**
 * ============================================================
 * TK Pro Enterprise OS — Developer CLI
 * Version: 0.4.0
 * Entry point: scripts/tk.js
 * ============================================================
 *
 * Usage:
 *   node scripts/tk.js <command> [options]
 *   ./scripts/tk.js <command> [options]   (after chmod +x)
 *
 * Examples:
 *   node scripts/tk.js help
 *   node scripts/tk.js status
 *   node scripts/tk.js ping
 *   node scripts/tk.js describe
 */

"use strict";

const path    = require("path");
const fs      = require("fs");

// ─── Load command registry ─────────────────────────────────

const COMMANDS_FILE = path.join(__dirname, "..", "tk.commands.json");
const manifest      = JSON.parse(fs.readFileSync(COMMANDS_FILE, "utf8"));

// ─── Load command implementations ─────────────────────────

const commandsDir = path.join(__dirname, "commands");
const commands    = {};

if (fs.existsSync(commandsDir)) {
  fs.readdirSync(commandsDir)
    .filter(f => f.endsWith(".js"))
    .forEach(f => {
      const mod = require(path.join(commandsDir, f));
      Object.assign(commands, mod);
    });
}

// ─── CLI Entry ─────────────────────────────────────────────

const args    = process.argv.slice(2);
const command = args[0] || "help";
const rest    = args.slice(1);

if (command === "help" || command === "--help" || command === "-h") {
  printHelp();
  process.exit(0);
}

if (command === "version" || command === "--version" || command === "-v") {
  console.log(`TK Pro Enterprise OS CLI v${manifest.version}`);
  process.exit(0);
}

const handler = commands[command];

if (!handler) {
  console.error(`\n  ✗ Unknown command: "${command}"\n`);
  console.error(`  Run "node scripts/tk.js help" to see available commands.\n`);
  process.exit(1);
}

Promise.resolve(handler(rest)).catch(err => {
  console.error(`\n  ✗ Error: ${err.message}\n`);
  process.exit(1);
});

// ─── Help printer ──────────────────────────────────────────

function printHelp() {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║            TK Pro Enterprise OS — Developer CLI              ║
║                       v${manifest.version.padEnd(37)}║
╚══════════════════════════════════════════════════════════════╝

Usage:
  node scripts/tk.js <command> [options]

Commands:`);

  if (manifest.groups) {
    manifest.groups.forEach(group => {
      console.log(`\n  ${group.name}`);
      (group.commands || []).forEach(cmd => {
        const impl = commands[cmd];
        const desc = impl && impl.description ? impl.description : "";
        console.log(`    ${cmd.padEnd(24)} ${desc}`);
      });
    });
  }

  console.log(`
  help                     Show this help message
  version                  Show CLI version
`);
}
