#!/usr/bin/env node
/**
 * Interactive, zero-dependency installer for yoncraft & yoncraft-voice.
 *
 * Works via:
 *   npx github:Yonas-L/yoncraft
 *   npx yoncraft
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
 *   -v, --version         print installed package version
 *   -h, --help            show usage
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { fileURLToPath } from "node:url";
import { runGateCheck, installGitHook } from "../skills/yoncraft/scripts/gate-check.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const HOME = os.homedir();

const BLOCK_START = "<!-- yoncraft:start -->";
const BLOCK_END = "<!-- yoncraft:end -->";
const COLOR_ENABLED = Boolean(output.isTTY) &&
  !(process.env.NO_COLOR && process.env.NO_COLOR.length > 0) &&
  process.env.TERM !== "dumb";

function paint(text, code) {
  return COLOR_ENABLED ? `\u001b[${code}m${text}\u001b[0m` : text;
}

function printBrand(label) {
  const art = [
    "██╗   ██╗ ██████╗ ███╗   ██╗ ██████╗██████╗  █████╗ ███████╗████████╗",
    "╚██╗ ██╔╝██╔═══██╗████╗  ██║██╔════╝██╔══██╗██╔══██╗██╔════╝╚══██╔══╝",
    " ╚████╔╝ ██║   ██║██╔██╗ ██║██║     ██████╔╝███████║█████╗     ██║   ",
    "  ╚██╔╝  ██║   ██║██║╚██╗██║██║     ██╔══██╗██╔══██║██╔══╝     ██║   ",
    "   ██║   ╚██████╔╝██║ ╚████║╚██████╗██║  ██║██║  ██║██║        ██║   ",
    "   ╚═╝    ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝        ╚═╝   ",
  ];
  const lineColors = ["1;96", "1;96", "1;36", "1;95", "1;95", "2;95"];
  const wordmark = [..."YONCRAFT"]
    .map((letter, index) => paint(letter, index % 2 === 0 ? "1;96" : "1;95"))
    .join(paint(" ", "2"));

  console.log("");
  art.forEach((line, idx) => console.log(`  ${paint(line, lineColors[idx])}`));
  console.log(`  ${wordmark}  ${paint("//", "2")}  ${paint("ENGINEERING WORKFLOW", "2")}  ${paint("//", "2")}  ${paint(label, "1;97")}`);
  console.log(`  ${paint("---------------------------------------------------------------------", "2")}\n`);
}

function printStep(step, total, label) {
  const marker = `${String(step).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  console.log(`\n  ${paint(marker, "1;96")}  ${paint(label.toUpperCase(), "1;97")}`);
}

function printNotice(label) {
  console.log(`\n  ${paint("CHECK", "1;93")}  ${paint(label.toUpperCase(), "1;97")}`);
}

function pathExists(filePath) {
  if (fs.existsSync(filePath)) return true;
  try {
    fs.lstatSync(filePath);
    return true;
  } catch {
    return false;
  }
}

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
  printBrand("COMMAND REFERENCE");
  console.log(`Usage:

  npx github:Yonas-L/yoncraft
  npx yoncraft [options]
  npx yoncraft check [--dir <path>] [--strict]
  npx yoncraft hook [--dir <path>] [--strict] [--remove]

Subcommands:
  check                 Verify YoncraftGuide.md stage gates, Mermaid diagrams, and progress.md
  hook                  Install (or --remove) a git pre-commit hook that runs yoncraft check

Options:
  --target <list|all>   Comma-separated: antigravity,claude,codex,gemini (or all)
  --mode <copy|symlink> Copy (default, safe for npx) or symlink (for local git clones)
  --voice / --no-voice  Include or skip yoncraft-voice chat persona (default: include)
  --adapters            Append persistent yoncraft pointer to global AGENTS/CLAUDE/GEMINI files
  --no-adapters         Skip updating global instruction files
  --dir <path>          Target project directory for check/hook (default: cwd)
  --strict              Fail check on missing guide/progress/user-stories in existing repos
  --remove              Remove the yoncraft block from .git/hooks/pre-commit
  --force               Replace existing yoncraft / yoncraft-voice folders
  --dry-run             Print what would happen without modifying files
  -y, --yes             Accept defaults without prompting
  -v, --version         Print the installed package version
  -h, --help            Show this help`);
}

function parseArgs(argv) {
  const opts = {
    command: "install",
    targets: null,
    mode: null,
    includeVoice: null,
    adapters: null,
    dir: null,
    strict: false,
    remove: false,
    force: false,
    dryRun: false,
    yes: false,
    version: false,
    help: false,
  };

  let i = 0;
  if (argv[0] && !argv[0].startsWith("-")) {
    if (!["check", "hook", "install"].includes(argv[0])) {
      throw new Error(`Unknown command "${argv[0]}" (run with --help)`);
    }
    opts.command = argv[0];
    i = 1;
  }

  for (; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") opts.help = true;
    else if (a === "-v" || a === "--version") opts.version = true;
    else if (a === "-y" || a === "--yes") opts.yes = true;
    else if (a === "--force") opts.force = true;
    else if (a === "--strict") opts.strict = true;
    else if (a === "--remove") opts.remove = true;
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--voice") opts.includeVoice = true;
    else if (a === "--no-voice") opts.includeVoice = false;
    else if (a === "--adapters") opts.adapters = true;
    else if (a === "--no-adapters") opts.adapters = false;
    else if (a === "--target" || a === "--mode" || a === "--dir") {
      const value = argv[++i];
      if (!value || value.startsWith("-")) {
        throw new Error(`${a} requires a value (run with --help)`);
      }
      if (a === "--target") opts.targets = value.toLowerCase();
      else if (a === "--mode") opts.mode = value.toLowerCase();
      else opts.dir = value;
    }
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

async function askYesNo(rl, question, defaultValue) {
  const hint = defaultValue ? "[Y/n]" : "[y/N]";
  while (true) {
    const answer = (await rl.question(`${question} ${hint} `)).trim().toLowerCase();
    if (!answer) return defaultValue;
    if (["y", "yes"].includes(answer)) return true;
    if (["n", "no"].includes(answer)) return false;
    console.log("Enter y or n.");
  }
}

async function promptOptions(opts) {
  const rl = readline.createInterface({ input, output });
  try {
    printBrand("INTERACTIVE SETUP");
    const npxMode = isRunningFromNpxCache();
    const totalSteps =
      Number(!opts.targets) +
      Number(opts.includeVoice === null) +
      Number(!opts.mode && !npxMode) +
      Number(opts.adapters === null);
    let currentStep = 0;
    const nextStep = (label) => printStep(++currentStep, totalSteps, label);

    let selectedTargets;
    if (opts.targets) {
      selectedTargets = resolveTargets(opts.targets);
    } else {
      nextStep("Choose agent targets");
      while (!selectedTargets) {
        TARGETS.forEach((target, index) => console.log(`  ${index + 1}) ${target.label}`));
        const allChoice = String(TARGETS.length + 1);
        console.log(`  ${allChoice}) All supported agents`);
        const answer = (
          await rl.question("Select numbers separated by commas, or type all [default: all]: ")
        ).trim().toLowerCase();
        if (!answer || answer === "all" || answer === allChoice) {
          selectedTargets = TARGETS;
          continue;
        }

        const parts = answer.split(",").map((part) => part.trim());
        const numbers = parts.map(Number);
        if (
          parts.some(
            (part, index) =>
              !/^\d+$/.test(part) || numbers[index] < 1 || numbers[index] > TARGETS.length
          )
        ) {
          console.log(`Choose 1–${TARGETS.length}, a comma-separated list, or all.`);
          continue;
        }

        selectedTargets = [...new Set(numbers)].map((number) => TARGETS[number - 1]);
        if (selectedTargets.length === 0) {
          selectedTargets = undefined;
          console.log("Choose at least one agent.");
        }
      }
    }

    let includeVoice = opts.includeVoice;
    if (includeVoice === null) {
      nextStep("Chat persona");
      includeVoice = await askYesNo(rl, "Include yoncraft-voice?", true);
    }

    let mode = opts.mode;
    if (!mode) {
      if (npxMode) {
        mode = "copy";
        console.log("\nCopy mode selected for npx so the install survives npm cache cleanup.");
      } else {
        nextStep("Install mode");
        while (!mode) {
          const answer = await rl.question(
            "1) Copy files  2) Symlink to this clone [default: copy]: "
          );
          const choice = answer.trim().toLowerCase();
          if (["", "1", "copy"].includes(choice)) {
            mode = "copy";
          } else if (["2", "symlink"].includes(choice)) {
            mode = "symlink";
          } else {
            console.log("Choose 1 for copy or 2 for symlink.");
          }
        }
      }
    }

    let adapters = opts.adapters;
    if (adapters === null) {
      nextStep("Persistent project guidance");
      adapters = await askYesNo(
        rl,
        "Add Yoncraft pointers to your global agent instruction files?",
        false
      );
    }

    let force = opts.force;
    if (!force && !opts.dryRun) {
      const anyExists = selectedTargets.some((target) =>
        target.skillDirs.some((dir) => {
          const skills = includeVoice ? ["yoncraft", "yoncraft-voice"] : ["yoncraft"];
          return skills.some((skill) => pathExists(path.join(dir, skill)));
        })
      );
      if (anyExists) {
        printNotice("Existing installation");
        force = await askYesNo(rl, "Replace existing Yoncraft skill folders?", false);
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

  const exists = pathExists(dest);

  if (exists && !force) {
    console.log(`  [skip] ${dest} (exists; use --force to overwrite)`);
    return;
  }

  if (dryRun) {
    console.log(`  [dry-run:${mode}] ${dest} <- ${src}`);
    return;
  }

  fs.mkdirSync(destRoot, { recursive: true });
  const suffix = `${process.pid}-${Date.now()}`;
  const staged = path.join(destRoot, `.${skillName}.yoncraft-${suffix}.new`);
  const backup = path.join(destRoot, `.${skillName}.yoncraft-${suffix}.old`);
  let backedUp = false;

  try {
    if (mode === "symlink") {
      fs.symlinkSync(src, staged, "dir");
    } else {
      fs.cpSync(src, staged, { recursive: true });
    }

    if (exists) {
      fs.renameSync(dest, backup);
      backedUp = true;
    }

    fs.renameSync(staged, dest);
  } catch (err) {
    if (pathExists(staged)) fs.rmSync(staged, { recursive: true, force: true });
    if (backedUp && pathExists(backup) && !pathExists(dest)) fs.renameSync(backup, dest);
    if (process.platform === "win32" && mode === "symlink" && err.code === "EPERM") {
      throw new Error(
        "Windows blocked symlink creation. Enable Developer Mode or rerun with --mode copy."
      );
    }
    throw err;
  }

  if (backedUp) {
    try {
      fs.rmSync(backup, { recursive: true, force: true });
    } catch (err) {
      console.warn(`  [warn] New install is active; remove old backup manually: ${backup} (${err.message})`);
    }
  }

  if (mode === "symlink") {
    console.log(`  [link] ${dest} -> ${src}`);
  } else {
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

function writeFileAtomically(filePath, contents) {
  const targetPath = fs.existsSync(filePath) && fs.lstatSync(filePath).isSymbolicLink()
    ? fs.realpathSync(filePath)
    : filePath;
  const dir = path.dirname(targetPath);
  const suffix = `${process.pid}-${Date.now()}`;
  const staged = path.join(dir, `.yoncraft-${suffix}.new`);
  const backup = path.join(dir, `.yoncraft-${suffix}.old`);
  const exists = pathExists(targetPath);
  const mode = exists ? fs.statSync(targetPath).mode & 0o777 : 0o666;
  let backedUp = false;

  try {
    fs.writeFileSync(staged, contents, { encoding: "utf8", mode, flag: "wx" });
    if (exists) {
      fs.renameSync(targetPath, backup);
      backedUp = true;
    }
    fs.renameSync(staged, targetPath);
  } catch (err) {
    if (pathExists(staged)) fs.rmSync(staged, { force: true });
    if (backedUp && pathExists(backup) && !pathExists(targetPath)) {
      fs.renameSync(backup, targetPath);
    }
    throw err;
  }

  if (backedUp) {
    try {
      fs.rmSync(backup, { force: true });
    } catch (err) {
      console.warn(`  [warn] Updated file is active; remove old backup manually: ${backup} (${err.message})`);
    }
  }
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
  if (
    (startIdx === -1) !== (endIdx === -1) ||
    (startIdx !== -1 && (endIdx <= startIdx ||
      existing.indexOf(BLOCK_START, startIdx + BLOCK_START.length) !== -1 ||
      existing.indexOf(BLOCK_END, endIdx + BLOCK_END.length) !== -1))
  ) {
    throw new Error(`Invalid or duplicate Yoncraft markers in ${target.adapterDest}; file was not changed.`);
  }

  let next;
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    next =
      existing.slice(0, startIdx) +
      block +
      existing.slice(endIdx + BLOCK_END.length).replace(/^\n*/, "");
  } else {
    next = existing ? `${existing.trimEnd()}\n\n${block}` : block;
  }

  writeFileAtomically(target.adapterDest, next);
  console.log(`  [adapter] updated ${target.adapterDest}`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }
  if (opts.version) {
    const packageJson = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8"));
    console.log(packageJson.version);
    return;
  }

  if (opts.command === "check") {
    printBrand("GATE CHECK");
    const res = runGateCheck({ dir: opts.dir || process.cwd(), strict: opts.strict });
    for (const p of res.passes) console.log(`  ${paint("[OK]", "1;32")}   ${p}`);
    for (const w of res.warnings) console.log(`  ${paint("[WARN]", "1;93")} ${w}`);
    for (const f of res.failures) console.log(`  ${paint("[FAIL]", "1;91")} ${f}`);
    console.log("");
    if (!res.ok) process.exit(1);
    return;
  }

  if (opts.command === "hook") {
    printBrand("GIT PRE-COMMIT HOOK");
    const res = installGitHook({
      dir: opts.dir || process.cwd(),
      strict: opts.strict,
      remove: opts.remove,
      dryRun: opts.dryRun,
    });
    console.log(`  [${res.action}] ${res.hookPath}`);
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
    printBrand(opts.dryRun ? "DRY RUN" : "INSTALLER");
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
      for (const skill of skills) {
        installSkillDir(skill, dir, {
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

  console.log(`\n  ${paint(`YONCRAFT // ${opts.dryRun ? "DRY RUN COMPLETE" : "READY"}`, "1;96")}`);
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
