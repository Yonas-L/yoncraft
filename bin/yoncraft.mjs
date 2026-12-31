#!/usr/bin/env node
/**
 * Interactive, zero-dependency installer for yoncraft & yoncraft-voice.
 *
 * Works via:
 *   npx github:Yonas-L/yoncraft
 *   npx yoncraft                  (once published to npm)
 *   node bin/yoncraft.mjs [flags]
 *
 * Flags:
 *   --target <list|all>   antigravity,claude,codex,gemini (or "all")
 *   --mode <copy|symlink> default: copy (safe for npx cache)
 *   --voice / --no-voice  include or skip yoncraft-voice chat persona
 *   --adapters            append persistent pointer block to global instruction file(s)
 *   --no-adapters         skip global instruction file updates
 *   --force               overwrite existing installed skill folders
 *   --dry-run             preview actions without writing files
 *   -y, --yes             non-interactive defaults (all, copy, voice, no adapters)
 *   -h, --help            show usage
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const HOME = os.homedir();

const BLOCK_START = "<!-- yoncraft:start -->";
const BLOCK_END = "<!-- yoncraft:end -->";

const TARGETS = [
  {
    id: "antigravity",
    label: "Antigravity",
    skillDirs: [
      path.join(HOME, ".agents", "skills"),
      ...(fs.existsSync(path.join(HOME, ".gemini", "config", "skills"))
        ? [path.join(HOME, ".gemini", "config", "skills")]
        : []),
    ],
    adapterSrc: path.join(REPO_ROOT, "adapters", "AGENTS.md"),
    adapterDest: path.join(HOME, ".gemini", "AGENTS.md"),
  },
  {
    id: "claude",
    label: "Claude Code",
    skillDirs: [path.join(HOME, ".claude", "skills")],
    adapterSrc: path.join(REPO_ROOT, "adapters", "CLAUDE.md"),
    adapterDest: path.join(HOME, ".claude", "CLAUDE.md"),
  },
  {
    id: "codex",
    label: "Codex",
    skillDirs: [path.join(HOME, ".codex", "skills")],
    adapterSrc: path.join(REPO_ROOT, "adapters", "AGENTS.md"),
    adapterDest: path.join(HOME, ".codex", "AGENTS.md"),
  },
  {
    id: "gemini",
    label: "Gemini CLI",
    skillDirs: [path.join(HOME, ".gemini", "skills")],
    adapterSrc: path.join(REPO_ROOT, "adapters", "GEMINI.md"),
    adapterDest: path.join(HOME, ".gemini", "GEMINI.md"),
  },
];

function printHelp() {
  console.log(`yoncraft installer — cross-agent engineering workflow & chat persona

Usage:
  npx github:Yonas-L/yoncraft
  npx yoncraft [options]

Options:
  --target <list|all>   Comma-separated: antigravity,claude,codex,gemini (or all)
  --mode <copy|symlink> Copy (default, safe for npx) or symlink (for local git clones)
  --voice / --no-voice  Include or skip yoncraft-voice chat persona (default: include)
  --adapters            Append persistent yoncraft pointer to global AGENTS/CLAUDE/GEMINI files
  --no-adapters         Skip updating global instruction files
  --force               Replace existing yoncraft / yoncraft-voice folders
  --dry-run             Print what would happen without modifying files
  -y, --yes             Accept defaults without prompting
  -h, --help            Show this help`);
}

function parseArgs(argv) {
  const opts = {
    targets: null,
    mode: null,
    includeVoice: null,
    adapters: null,
    force: false,
    dryRun: false,
    yes: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") opts.help = true;
    else if (a === "-y" || a === "--yes") opts.yes = true;
    else if (a === "--force") opts.force = true;
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--voice") opts.includeVoice = true;
    else if (a === "--no-voice") opts.includeVoice = false;
    else if (a === "--adapters") opts.adapters = true;
    else if (a === "--no-adapters") opts.adapters = false;
    else if (a === "--target") opts.targets = (argv[++i] || "").toLowerCase();
    else if (a === "--mode") opts.mode = (argv[++i] || "").toLowerCase();
    else throw new Error(`Unknown flag: ${a} (run with --help)`);
  }
  return opts;
}

function resolveTargets(raw) {
  if (!raw || raw === "all") return TARGETS;
  const parts = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const selected = [];
  for (const p of parts) {
    const found = TARGETS.find((t) => t.id === p);
    if (!found) {
      throw new Error(
        `Unknown target "${p}". Valid: ${TARGETS.map((t) => t.id).join(", ")}, all`
      );
    }
    if (!selected.includes(found)) selected.push(found);
  }
  return selected;
}

function isRunningFromNpxCache() {
  return REPO_ROOT.includes(`${path.sep}_npx${path.sep}`);
}

function parseBool(answer, fallback) {
  const s = answer.trim().toLowerCase();
  if (!s) return fallback;
  if (["y", "yes"].includes(s)) return true;
  if (["n", "no"].includes(s)) return false;
  return fallback;
}

async function promptOptions(opts) {
  const rl = readline.createInterface({ input, output });
  try {
    console.log("\nyoncraft installer\n");

    let selectedTargets;
    if (opts.targets) {
      selectedTargets = resolveTargets(opts.targets);
    } else {
      console.log("Which AI agent(s) should receive yoncraft?");
      TARGETS.forEach((t, idx) => console.log(`  ${idx + 1}) ${t.label}`));
      console.log(`  ${TARGETS.length + 1}) All of the above`);
      const ans = await rl.question("Pick numbers (e.g. 1,2) [default: 5]: ");
      const cleaned = ans.trim() || String(TARGETS.length + 1);
      const nums = cleaned
        .split(",")
        .map((n) => Number(n.trim()))
        .filter((n) => !Number.isNaN(n));
      if (nums.includes(TARGETS.length + 1) || nums.length === 0) {
        selectedTargets = TARGETS;
      } else {
        selectedTargets = [];
        for (const n of nums) {
          if (TARGETS[n - 1] && !selectedTargets.includes(TARGETS[n - 1])) {
            selectedTargets.push(TARGETS[n - 1]);
          }
        }
        if (selectedTargets.length === 0) selectedTargets = TARGETS;
      }
    }

    let includeVoice = opts.includeVoice;
    if (includeVoice === null) {
      const ans = await rl.question(
        "\nInclude yoncraft-voice chat persona (witty, direct, chat-only)? [Y/n]: "
      );
      includeVoice = parseBool(ans, true);
    }

    let mode = opts.mode;
    if (!mode) {
      const defaultMode = isRunningFromNpxCache() ? "copy" : "copy";
      const hint = isRunningFromNpxCache()
        ? "npx cache detected — copy recommended"
        : "copy is standalone; symlink auto-updates from this clone";
      const ans = await rl.question(
        `\nInstall mode: 1) copy (${hint})  2) symlink [default: ${defaultMode}]: `
      );
      const s = ans.trim().toLowerCase();
      mode = s === "2" || s === "symlink" ? "symlink" : "copy";
    }

    let adapters = opts.adapters;
    if (adapters === null) {
      const ans = await rl.question(
        "\nAppend persistent pointer block to global AGENTS.md / CLAUDE.md / GEMINI.md? [y/N]: "
      );
      adapters = parseBool(ans, false);
    }

    let force = opts.force;
    if (!force && !opts.dryRun) {
      const anyExists = selectedTargets.some((t) =>
        t.skillDirs.some((dir) => {
          const skills = includeVoice ? ["yoncraft", "yoncraft-voice"] : ["yoncraft"];
          return skills.some((sk) => fs.existsSync(path.join(dir, sk)));
        })
      );
      if (anyExists) {
        const ans = await rl.question(
          "\nExisting yoncraft installation found. Overwrite it? [y/N]: "
        );
        force = parseBool(ans, false);
      }
    }

    return { selectedTargets, includeVoice, mode, adapters, force };
  } finally {
    rl.close();
  }
}

function installSkillDir(skillName, destRoot, { mode, force, dryRun }) {
  const src = path.join(REPO_ROOT, "skills", skillName);
  const dest = path.join(destRoot, skillName);

  const exists = fs.existsSync(dest) || (() => {
    try {
      fs.lstatSync(dest);
      return true;
    } catch {
      return false;
    }
  })();

  if (exists && !force) {
    console.log(`  [skip] ${dest} (exists; use --force to overwrite)`);
    return;
  }

  if (dryRun) {
    console.log(`  [dry-run:${mode}] ${dest} <- ${src}`);
    return;
  }

  fs.mkdirSync(destRoot, { recursive: true });
  if (exists) fs.rmSync(dest, { recursive: true, force: true });

  if (mode === "symlink") {
    fs.symlinkSync(src, dest, "dir");
    console.log(`  [link] ${dest} -> ${src}`);
  } else {
    fs.cpSync(src, dest, { recursive: true });
    console.log(`  [copy] ${dest}`);
  }
}

function stripVoiceLine(text) {
  return text
    .split("\n")
    .filter((line) => !line.includes("yoncraft-voice"))
    .join("\n")
    .trim();
}

function upsertAdapter(target, { includeVoice, dryRun }) {
  let content = fs.readFileSync(target.adapterSrc, "utf8").trim();
  if (!includeVoice) content = stripVoiceLine(content);
  const block = `${BLOCK_START}\n${content}\n${BLOCK_END}\n`;

  if (dryRun) {
    console.log(`  [dry-run:adapter] update ${target.adapterDest}`);
    return;
  }

  fs.mkdirSync(path.dirname(target.adapterDest), { recursive: true });
  const existing = fs.existsSync(target.adapterDest)
    ? fs.readFileSync(target.adapterDest, "utf8")
    : "";

  const startIdx = existing.indexOf(BLOCK_START);
  const endIdx = existing.indexOf(BLOCK_END);

  let next;
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    next =
      existing.slice(0, startIdx) +
      block +
      existing.slice(endIdx + BLOCK_END.length).replace(/^\n*/, "");
  } else {
    next = existing ? `${existing.trimEnd()}\n\n${block}` : block;
  }

  fs.writeFileSync(target.adapterDest, next, "utf8");
  console.log(`  [adapter] updated ${target.adapterDest}`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  if (opts.mode && !["copy", "symlink"].includes(opts.mode)) {
    throw new Error(`Invalid --mode "${opts.mode}". Use copy or symlink.`);
  }

  const interactive = !opts.yes && input.isTTY && output.isTTY &&
    !(opts.targets && opts.mode !== null && opts.includeVoice !== null && opts.adapters !== null);

  let cfg;
  if (interactive) {
    cfg = await promptOptions(opts);
  } else {
    cfg = {
      selectedTargets: resolveTargets(opts.targets || "all"),
      includeVoice: opts.includeVoice ?? true,
      mode: opts.mode || "copy",
      adapters: opts.adapters ?? false,
      force: opts.force,
    };
  }

  if (cfg.mode === "symlink" && isRunningFromNpxCache()) {
    console.log(
      "\n[warn] Running from npx cache; switching mode to 'copy' so links won't break later."
    );
    cfg.mode = "copy";
  }

  const skills = cfg.includeVoice ? ["yoncraft", "yoncraft-voice"] : ["yoncraft"];
  console.log(
    `\nPlan: skills=[${skills.join(", ")}] mode=${cfg.mode} adapters=${cfg.adapters} dryRun=${opts.dryRun}\n`
  );

  const seenAdapterDests = new Set();
  for (const target of cfg.selectedTargets) {
    console.log(`${target.label}:`);
    for (const dir of target.skillDirs) {
      for (const sk of skills) {
        installSkillDir(sk, dir, {
          mode: cfg.mode,
          force: cfg.force,
          dryRun: opts.dryRun,
        });
      }
    }
    if (cfg.adapters && !seenAdapterDests.has(target.adapterDest)) {
      seenAdapterDests.add(target.adapterDest);
      upsertAdapter(target, {
        includeVoice: cfg.includeVoice,
        dryRun: opts.dryRun,
      });
    }
  }

  console.log("\nDone.");
  if (!cfg.adapters) {
    console.log(
      "Tip: rerun with --adapters to persist yoncraft pointers in global AGENTS.md / CLAUDE.md / GEMINI.md."
    );
  }
  if (!opts.dryRun) {
    console.log(
      "Next: start a project chat and invoke yoncraft (or run skills/yoncraft/scripts/check-skills.sh)."
    );
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
