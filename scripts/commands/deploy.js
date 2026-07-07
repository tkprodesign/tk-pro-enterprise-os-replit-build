/**
 * ============================================================
 * TK Pro Enterprise OS — CLI Commands: Deploy
 * ============================================================
 */

"use strict";

const { execSync } = require("child_process");
const path         = require("path");

function run(cmd, label) {
  console.log(`\n  ➜ ${label}`);
  console.log(`    $ ${cmd}\n`);
  try {
    execSync(cmd, { stdio: "inherit", cwd: process.cwd() });
    console.log(`\n  ✓ ${label} complete.\n`);
  } catch (e) {
    console.error(`\n  ✗ ${label} failed.\n`);
    throw e;
  }
}

async function cmdDeployBackend() {
  run("cd backend && clasp push", "Pushing Apps Script backend");
}
cmdDeployBackend.description = "Push the Apps Script backend via clasp";

async function cmdDeployWorker() {
  run("cd worker && npx wrangler deploy", "Deploying Cloudflare Worker");
}
cmdDeployWorker.description = "Deploy the Cloudflare Worker via wrangler";

async function cmdDeployAll() {
  await cmdDeployBackend();
  await cmdDeployWorker();
  console.log("  ✓ Full deployment complete.\n");
}
cmdDeployAll.description = "Deploy backend and Worker in sequence";

module.exports = {
  "deploy.backend": cmdDeployBackend,
  "deploy.worker":  cmdDeployWorker,
  "deploy.all":     cmdDeployAll
};
