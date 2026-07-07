/**
 * ============================================================
 * TK Pro Enterprise OS — CLI Commands: Git
 * ============================================================
 */

"use strict";

const { execSync } = require("child_process");

function run(cmd) {
  execSync(cmd, { stdio: "inherit", cwd: process.cwd() });
}

async function cmdGitStatus(args) {
  run("git status");
}
cmdGitStatus.description = "Show git working tree status";

async function cmdGitPush(args) {
  const msg = args[0] || "Update";
  run(`git add . && git commit -m "${msg}" && git push`);
}
cmdGitPush.description = "Stage, commit, and push (pass commit message as arg)";

async function cmdGitPull() {
  run("git pull");
}
cmdGitPull.description = "Pull latest changes from remote";

async function cmdGitLog() {
  run("git log --oneline -20");
}
cmdGitLog.description = "Show last 20 commits";

module.exports = {
  "git.status": cmdGitStatus,
  "git.push":   cmdGitPush,
  "git.pull":   cmdGitPull,
  "git.log":    cmdGitLog
};
