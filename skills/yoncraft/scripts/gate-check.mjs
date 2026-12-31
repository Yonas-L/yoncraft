/**
 * Deterministic gate & hook checker for yoncraft projects.
 * Verifies YoncraftGuide.md stage gates, placeholder completion, build-order discipline,
 * domain SKILL.md/progress.md presence, and backend user-stories.md.
 */

import fs from "node:fs";
import path from "node:path";

const APP_CODE_DIRS = ["src", "app", "backend", "frontend", "api"];
const DOMAIN_DIRS = ["infra", "database", "backend", "api", "frontend", "security"];

const HOOK_START = "# yoncraft-hook:start";
const HOOK_END = "# yoncraft-hook:end";

function hasTemplatePlaceholder(text) {
  return /<(?:name|YYYY-MM-DD|concise statement|roles[^>\n]*|date \/ duration|gap|what we removed[^>\n]*|A\/B\/C[^>\n]*|decision|monolith[^>\n]*|framework[^>\n]*|engine[^>\n]*|branch strategy[^>\n]*|org\/repo[^>\n]*|Docker[^>\n]*|key controls|role|task \d|criterion)>/i.test(
    text
  );
}

function extractField(text, label) {
  const re = new RegExp(`^-\\s*\\*\\*${label}:\\*\\*\\s*(.+)$`, "mi");
  const m = text.match(re);
  if (!m) return "";
  return m[1].trim().replace(/^`|`$/g, "");
}

function extractSection(text, headingPrefix) {
  const idx = text.search(new RegExp(`^##\\s+${headingPrefix}`, "m"));
  if (idx === -1) return "";
  const rest = text.slice(idx);
  const nextIdx = rest.slice(3).search(/^##\s+/m);
  return nextIdx === -1 ? rest : rest.slice(0, nextIdx + 3);
}

function dirHasRealFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return false;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    if (["SKILL.md", "progress.md", "user-stories.md"].includes(e.name)) continue;
    return true;
  }
  return false;
}

export function runGateCheck({ dir = process.cwd(), strict = false } = {}) {
  const root = path.resolve(dir);
  const guidePath = path.join(root, "YoncraftGuide.md");
  const failures = [];
  const warnings = [];
  const passes = [];

  const existingAppDirs = APP_CODE_DIRS.filter((d) => dirHasRealFiles(path.join(root, d)));

  if (!fs.existsSync(guidePath)) {
    if (existingAppDirs.length === 0) {
      passes.push("Pre-discovery folder (no YoncraftGuide.md or app code yet) — ready for Stage 00.");
      return { ok: true, root, passes, warnings, failures };
    }

    const hasGit = fs.existsSync(path.join(root, ".git"));
    if (hasGit && !strict) {
      warnings.push(
        `Existing repo (${existingAppDirs.join(", ")}) has no YoncraftGuide.md. Scoped changes are allowed; run with --strict or start Stage 00 to enforce full gates.`
      );
      return { ok: true, root, passes, warnings, failures };
    }

    failures.push(
      `App code found (${existingAppDirs.join(", ")}) without YoncraftGuide.md. Complete Stages 00–04 before writing app code.`
    );
    return { ok: false, root, passes, warnings, failures };
  }

  const guide = fs.readFileSync(guidePath, "utf8");
  passes.push("YoncraftGuide.md found.");

  const projectType = extractField(guide, "Type").toLowerCase();
  const stageRaw = extractField(guide, "Active Stage");
  const status = extractField(guide, "Status").toLowerCase();
  const stageNum = Number.parseInt(stageRaw, 10);

  if (Number.isNaN(stageNum) || stageNum < 0 || stageNum > 5) {
    failures.push(`Invalid or unfilled Active Stage ("${stageRaw || "missing"}"). Expected 00–05.`);
  } else {
    passes.push(`Active Stage: ${String(stageNum).padStart(2, "0")} (Status: ${status || "unset"}).`);
  }

  // Enforce build-order lock before app code exists on greenfield projects.
  if (
    existingAppDirs.length > 0 &&
    projectType === "greenfield" &&
    (!Number.isNaN(stageNum) && stageNum < 5 || !["locked", "executing"].includes(status))
  ) {
    failures.push(
      `App code (${existingAppDirs.join(", ")}) exists while Stage=${stageRaw || "?"} and Status=${status || "?"}. Lock Stage 04 blueprint before Stage 05 coding.`
    );
  }

  // Stage-specific completeness checks.
  if (!Number.isNaN(stageNum) && stageNum >= 1) {
    const s1 = extractSection(guide, "Stage 01");
    if (!s1 || hasTemplatePlaceholder(s1)) {
      failures.push("Stage 01 (Why We Are Here) still has unfilled template placeholders.");
    } else {
      passes.push("Stage 01 discovery fields completed.");
    }
  }

  if (!Number.isNaN(stageNum) && stageNum >= 2) {
    const s2 = extractSection(guide, "Stage 02");
    if (!s2 || hasTemplatePlaceholder(s2)) {
      failures.push("Stage 02 (Feasibility) still has unfilled template placeholders.");
    } else if (!/```mermaid\b/i.test(s2) && !/```mermaid\b/i.test(guide)) {
      failures.push("Stage 02+ requires at least one Mermaid block diagram (no ASCII arrows).");
    } else {
      passes.push("Stage 02 feasibility & Mermaid diagram present.");
    }
  }

  if (!Number.isNaN(stageNum) && stageNum >= 3) {
    const s3 = extractSection(guide, "Stage 03");
    if (!s3 || hasTemplatePlaceholder(s3) || !extractField(s3, "Recommended Option")) {
      failures.push("Stage 03 (Architecture Options) is incomplete or missing Recommended Option.");
    } else {
      passes.push("Stage 03 architecture options documented.");
    }
  }

  if (!Number.isNaN(stageNum) && stageNum >= 4) {
    const s4 = extractSection(guide, "Stage 04");
    if (!s4 || hasTemplatePlaceholder(s4)) {
      failures.push("Stage 04 (Locked Blueprint) still has unfilled template placeholders.");
    } else if (!["locked", "executing"].includes(status)) {
      failures.push(`Stage 04+ requires Status: locked or executing (found "${status || "missing"}").`);
    } else {
      passes.push("Stage 04 blueprint locked.");
    }
  }

  // Domain folder memory checks (Stage 05).
  for (const dom of DOMAIN_DIRS) {
    const domDir = path.join(root, dom);
    if (!fs.existsSync(domDir)) continue;

    const skillFile = path.join(domDir, "SKILL.md");
    const progFile = path.join(domDir, "progress.md");

    if (!fs.existsSync(skillFile) && stageNum >= 5) {
      warnings.push(`${dom}/ exists without ${dom}/SKILL.md (recommended for domain rules).`);
    }
    if (!fs.existsSync(progFile)) {
      const msg = `${dom}/ is missing ${dom}/progress.md.`;
      if (strict || stageNum >= 5) failures.push(msg);
      else warnings.push(msg);
    } else {
      const progText = fs.readFileSync(progFile, "utf8");
      if (hasTemplatePlaceholder(progText)) {
        failures.push(`${dom}/progress.md still contains unfilled template placeholders.`);
      } else {
        passes.push(`${dom}/progress.md present.`);
      }
    }

    if (dom === "backend" && dirHasRealFiles(domDir)) {
      const storiesPath = path.join(domDir, "user-stories.md");
      if (!fs.existsSync(storiesPath)) {
        const msg = "backend/ has code but is missing backend/user-stories.md.";
        if (strict) failures.push(msg);
        else warnings.push(msg);
      } else {
        const storiesText = fs.readFileSync(storiesPath, "utf8");
        if (hasTemplatePlaceholder(storiesText)) {
          failures.push("backend/user-stories.md still contains unfilled template placeholders.");
        } else {
          passes.push("backend/user-stories.md present.");
        }
      }
    }
  }

  return { ok: failures.length === 0, root, passes, warnings, failures };
}

export function installGitHook({ dir = process.cwd(), strict = false, remove = false, dryRun = false } = {}) {
  const root = path.resolve(dir);
  const gitDir = path.join(root, ".git");
  if (!fs.existsSync(gitDir)) {
    throw new Error(`No .git directory found in ${root}. Run "git init" first.`);
  }

  const hookPath = path.join(gitDir, "hooks", "pre-commit");
  const existing = fs.existsSync(hookPath) ? fs.readFileSync(hookPath, "utf8") : "";
  const startIdx = existing.indexOf(HOOK_START);
  const endIdx = existing.indexOf(HOOK_END);

  if ((startIdx === -1) !== (endIdx === -1) || (startIdx !== -1 && endIdx <= startIdx)) {
    throw new Error(`Invalid yoncraft hook markers in ${hookPath}; file was not changed.`);
  }

  if (remove) {
    if (startIdx === -1) return { action: "noop", hookPath };
    const cleaned = (
      existing.slice(0, startIdx) +
      existing.slice(endIdx + HOOK_END.length)
    ).trim();
    if (!dryRun) {
      if (!cleaned || cleaned === "#!/bin/sh" || cleaned === "#!/usr/bin/env sh") {
        fs.rmSync(hookPath, { force: true });
      } else {
        fs.writeFileSync(hookPath, `${cleaned}\n`, { encoding: "utf8", mode: 0o755 });
      }
    }
    return { action: "removed", hookPath };
  }

  const strictFlag = strict ? " --strict" : "";
  const block = [
    HOOK_START,
    `echo "[yoncraft] Checking stage gates..."`,
    `if command -v yoncraft >/dev/null 2>&1; then`,
    `  yoncraft check${strictFlag}`,
    `elif command -v npx >/dev/null 2>&1; then`,
    `  npx --no-install yoncraft check${strictFlag} || { echo "[yoncraft] Run 'npm i -g yoncraft' or check gates manually."; exit 1; }`,
    `else`,
    `  echo "[yoncraft] yoncraft/npx not on PATH; skipping gate check."`,
    `fi`,
    HOOK_END,
    "",
  ].join("\n");

  let next;
  if (startIdx !== -1) {
    next =
      existing.slice(0, startIdx) +
      block +
      existing.slice(endIdx + HOOK_END.length).replace(/^\n*/, "");
  } else if (existing.trim()) {
    next = `${existing.trimEnd()}\n\n${block}`;
  } else {
    next = `#!/usr/bin/env sh\nset -e\n\n${block}`;
  }

  if (!dryRun) {
    fs.mkdirSync(path.dirname(hookPath), { recursive: true });
    fs.writeFileSync(hookPath, next, { encoding: "utf8", mode: 0o755 });
  }
  return { action: startIdx !== -1 ? "updated" : "installed", hookPath };
}
