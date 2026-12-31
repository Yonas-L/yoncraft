#!/usr/bin/env node

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "../../..");
const cliPath = path.join(repoRoot, "bin", "yoncraft.mjs");
const tempHome = fs.mkdtempSync(path.join(os.tmpdir(), "yoncraft-install-smoke-"));
const env = {
  ...process.env,
  HOME: tempHome,
  USERPROFILE: tempHome,
};

function runCli(args) {
  const result = spawnSync(process.execPath, [cliPath, ...args], {
    cwd: repoRoot,
    env,
    encoding: "utf8",
  });
  if (result.error) throw result.error;
  return result;
}

function runInstaller(extraArgs = []) {
  const result = runCli([
    ...extraArgs,
    "--target",
    "all",
    "--no-voice",
    "--mode",
    "copy",
    "--adapters",
    "--yes",
  ]);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout;
}

function count(text, marker) {
  return text.split(marker).length - 1;
}

try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8"));
  const version = runCli(["--version"]);
  assert.equal(version.status, 0, version.stderr);
  assert.equal(version.stdout.trim(), packageJson.version);

  const missingTarget = runCli(["--target"]);
  assert.equal(missingTarget.status, 1);
  assert.match(missingTarget.stderr, /--target requires a value/);

  const firstOutput = runInstaller();
  assert.match(firstOutput, /Y\s+O\s+N\s+C\s+R\s+A\s+F\s+T/);
  assert.doesNotMatch(firstOutput, /\u001b\[/, "Non-interactive output should not include ANSI colors");

  const skillDirs = [
    path.join(tempHome, ".agents", "skills"),
    path.join(tempHome, ".claude", "skills"),
    path.join(tempHome, ".codex", "skills"),
    path.join(tempHome, ".gemini", "skills"),
  ];
  for (const dir of skillDirs) {
    assert.ok(fs.existsSync(path.join(dir, "yoncraft", "SKILL.md")), `Missing skill under ${dir}`);
    assert.ok(!fs.existsSync(path.join(dir, "yoncraft-voice")), `Unexpected voice skill under ${dir}`);
  }

  const adapterPaths = [
    path.join(tempHome, ".gemini", "AGENTS.md"),
    path.join(tempHome, ".claude", "CLAUDE.md"),
    path.join(tempHome, ".codex", "AGENTS.md"),
    path.join(tempHome, ".gemini", "GEMINI.md"),
  ];
  runInstaller();
  runInstaller(["--force"]);
  for (const adapterPath of adapterPaths) {
    const content = fs.readFileSync(adapterPath, "utf8");
    assert.equal(count(content, "<!-- yoncraft:start -->"), 1, `Duplicate adapter block in ${adapterPath}`);
    assert.equal(count(content, "<!-- yoncraft:end -->"), 1, `Missing adapter end marker in ${adapterPath}`);
    assert.ok(!content.includes("yoncraft-voice"), `Voice pointer remained in ${adapterPath}`);
  }
  for (const dir of skillDirs) {
    assert.ok(
      !fs.readdirSync(dir).some((entry) => entry.includes(".yoncraft-")),
      `Temporary install files remained under ${dir}`
    );
  }

  const malformedAdapter = adapterPaths[1];
  const preservedContent = "Keep this guidance.\n<!-- yoncraft:start -->\n";
  fs.writeFileSync(malformedAdapter, preservedContent, "utf8");
  const rejectedUpdate = runCli([
    "--target",
    "claude",
    "--no-voice",
    "--mode",
    "copy",
    "--adapters",
    "--yes",
  ]);
  assert.equal(rejectedUpdate.status, 1);
  assert.equal(fs.readFileSync(malformedAdapter, "utf8"), preservedContent);

  console.log("CLI flags, copy installation, and safe adapter update smoke check passed.");
} finally {
  fs.rmSync(tempHome, { recursive: true, force: true });
}
