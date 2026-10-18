#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import path from "node:path";
import process from "node:process";

const repoRoot = process.cwd();
const aptValidator = path.resolve(repoRoot, "../apt-principles-agents/scripts/validate-ai-readiness.mjs");

const commands = [
  ["pnpm", ["lint"]],
  ["pnpm", ["typecheck"]],
  ["pnpm", ["check:design"]],
  ["pnpm", ["test"]],
  ["pnpm", ["test:bundle"]],
  ["pnpm", ["build"]],
  ["pnpm", ["check:bundle"]],
  ["pnpm", ["--filter", "@apt-anet-integration/worker", "build"]],
  ["node", [path.resolve(repoRoot, "../apt-principles-agents/scripts/validate-project-profile.mjs"), "--repo-root", repoRoot]],
  ["node", [aptValidator, "--repo-root", repoRoot, "--json"]]
];

let failed = false;

for (const [command, args] of commands) {
  const executable = command === "pnpm" && process.env.npm_execpath
    ? process.execPath
    : command;
  const executableArgs = command === "pnpm" && process.env.npm_execpath
    ? [process.env.npm_execpath, ...args]
    : args;
  const display = [command, ...args].join(" ");
  console.log(`\n> ${display}`);
  const result = spawnSync(executable, executableArgs, {
    cwd: repoRoot,
    stdio: "inherit"
  });

  if (result.error) {
    failed = true;
    console.error(`Command failed: ${display}`);
    console.error(result.error.message);
    break;
  }

  if (result.status !== 0) {
    failed = true;
    console.error(`Command failed: ${display}`);
    break;
  }
}

process.exitCode = failed ? 1 : 0;
