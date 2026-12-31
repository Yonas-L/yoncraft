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

  // Gate check + git pre-commit hook tests
  const sampleDir = path.join(repoRoot, "examples", "sample-project");
  const sampleCheck = runCli(["check", "--dir", sampleDir]);
  assert.equal(sampleCheck.status, 0, sampleCheck.stderr || sampleCheck.stdout);

  const badProject = path.join(tempHome, "bad-project");
  fs.mkdirSync(path.join(badProject, "src"), { recursive: true });
  fs.writeFileSync(path.join(badProject, "src", "index.js"), "console.log(1);\n");
  const failCheck = runCli(["check", "--dir", badProject]);
  assert.equal(failCheck.status, 1, "App code without YoncraftGuide.md should fail check");

  const hookProject = path.join(tempHome, "hook-project");
  fs.mkdirSync(path.join(hookProject, ".git", "hooks"), { recursive: true });
  const preCommit = path.join(hookProject, ".git", "hooks", "pre-commit");
  fs.writeFileSync(preCommit, "#!/usr/bin/env sh\necho existing-hook\n", { mode: 0o755 });
  const addHook = runCli(["hook", "--dir", hookProject, "--strict"]);
  assert.equal(addHook.status, 0, addHook.stderr || addHook.stdout);
  const hookBody = fs.readFileSync(preCommit, "utf8");
  assert.ok(hookBody.includes("existing-hook"), "Existing pre-commit hook should be preserved");
  assert.ok(hookBody.includes("yoncraft check --strict"), "yoncraft check --strict should be added");
  const rmHook = runCli(["hook", "--dir", hookProject, "--remove"]);
  assert.equal(rmHook.status, 0, rmHook.stderr || rmHook.stdout);
  const afterRm = fs.readFileSync(preCommit, "utf8");
  assert.ok(afterRm.includes("existing-hook"));
  assert.ok(!afterRm.includes("yoncraft-hook:start"));

  console.log("CLI flags, copy installation, adapter recovery, and gate check/hook passed.");
} finally {
  fs.rmSync(tempHome, { recursive: true, force: true });
}
