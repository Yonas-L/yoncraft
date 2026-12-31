<h1 align="center">yoncraft</h1>

<p align="center"><strong>AI can do a lot. The hard part is giving it the right guidance and decisions.</strong></p>

<p align="center">
  <img src="https://raw.githubusercontent.com/Yonas-L/yoncraft/main/assets/cli-preview.png" alt="yoncraft interactive CLI setup showing the YONCRAFT wordmark and agent target selector" width="640" />
</p>

I built Yoncraft because I was tired of seeing coding agents jump into implementation before the problem was clear, lose important decisions between chats, and reread the same project every session. Better prompts alone did not fix that. I wanted a workflow that helps an agent understand what it is building, keep the decisions easy to find, and pick up where it left off.

Yoncraft is an open-source project workflow for Antigravity, Claude Code, Codex, and Gemini CLI. Use the full lifecycle for a new project or a substantial redesign. For a small change in an existing project, resume from its guide and current progress instead of restarting discovery.

## Why use it

- **Make the big calls before they turn into code.** Work through discovery, feasibility, and architecture, with the user involved at the decision gates.
- **Keep project context between sessions.** `YoncraftGuide.md` holds decisions; domain `progress.md` files show what is next.
- **Spend context where it matters.** The core skill routes to one stage and the relevant rules instead of loading everything at once.
- **Keep specialist skills useful.** Yoncraft can hand off framework or design work to a matching skill and still has built-in guidance when that skill is missing.
- **Give people a readable plan.** Keep the Markdown guide concise for agents and export a polished PDF for review.

## How I put it together

The core skill is a short router. Detailed stage instructions, engineering rules, and templates live in separate files and load only when needed. Each stage has a clear outcome and pauses when a decision needs the user's input. This keeps the workflow understandable without making every coding task run through every stage.

I also took inspiration from specialist skills without copying their full instructions into Yoncraft:

- **`grill-me`:** sharpen important product and architecture choices with focused questions. Yoncraft uses that idea at its decision points; the normal flow stays concise, and the skill is optional.
- **`awwwards`:** bring a clear concept and deliberate visual craft to showcase work. Yoncraft routes to it for brand, portfolio, and landing-page projects while keeping usability and accessibility in view.
- **Visual review skills such as `jury`:** use screenshots, responsive behavior, accessibility, and browser evidence to guide fixes instead of relying on a vague "looks good" check. Deeper scoring stays optional.
- **Framework skills:** let them own their framework's idioms and tools; Yoncraft handles the project workflow and decision record around them.

The goal is to coordinate specialists, not recreate or bundle them. The optional skills are listed in `skills/yoncraft/skills.yaml`; the core workflow remains usable when they are not installed.

## What's included

| Skill | What it does |
| --- | --- |
| **`yoncraft`** | Guides software projects from discovery to implementation, with staged decisions, project memory, and on-demand engineering rules. |
| **`yoncraft-voice`** | Optional chat persona. It keeps its tone in conversation and out of code, specifications, commits, and PDFs. |

## Workflow at a glance

```mermaid
flowchart LR
    S0["00 Bootstrap<br/>Check project and skills"] --> S1["01 Discovery<br/>Problem and users"]
    S1 --> S2["02 Feasibility<br/>Constraints and risks"]
    S2 --> S3["03 Architecture<br/>Compare options"]
    S3 --> S4["04 Blueprint<br/>Confirm decisions"]
    S4 --> S5["05 Scaffold and build<br/>Track execution"]
```

For a new project, the build order is foundations first: hosting and environments, repo and CI/CD, database and ERD, backend stories and tests, API contracts, then frontend, SEO, and other approved scope.

## Quick start with your agent

Don't want to read the whole README or run setup commands yourself? Copy this prompt into Antigravity, Claude Code, Codex, or Gemini CLI and let your agent install and start Yoncraft with you:

```text
Install and start Yoncraft (https://github.com/Yonas-L/yoncraft, npm package `yoncraft`).

1. Before changing anything, check Node.js >= 22 is installed, then ask me:
   - which agent(s) to install for (Antigravity, Claude Code, Codex, Gemini CLI, or all)
   - whether to include the optional `yoncraft-voice` chat persona
   - whether to add persistent pointer blocks to my global AGENTS.md / CLAUDE.md / GEMINI.md
   - whether to overwrite any existing `yoncraft` installation if found
2. Run the matching `npx --yes yoncraft --target ... --mode copy --yes` command (use `npx.cmd` on Windows PowerShell) with the exact flags I approved — add `--no-voice` if I decline voice, `--adapters` if I approve global pointers, and `--force` only if I approve overwriting.
3. Confirm it installed cleanly, then start this project using `yoncraft` at Stage 00 (ask if this is a new project or an existing repo — do not skip gates or jump straight to code).
```

Already installed? Paste this into a fresh chat in your project folder:

```text
Use yoncraft and yoncraft-voice. I'm starting a new project here — start at Stage 00.
```

*(For an existing repo, replace "a new project" with "an existing project".)*

## Install

Install Node.js 22 or newer; use an active or maintenance LTS release for production. The npm installer is the recommended route on all three operating systems; it uses copy mode by default, so it does not depend on symlink permissions.

The package is published as [`yoncraft` on npm](https://www.npmjs.com/package/yoncraft).

| System and shell | Interactive setup |
| --- | --- |
| macOS Terminal | `npx yoncraft` |
| Linux terminal | `npx yoncraft` |
| Windows PowerShell | `npx.cmd yoncraft` |
| Windows Command Prompt | `npx yoncraft` |

The installer asks which agents to set up, whether to include `yoncraft-voice`, and whether to add persistent pointers to your agent instructions. On Windows, use `npx.cmd` in PowerShell if script execution policy blocks `npx`.

The interactive setup uses a colored **YONCRAFT** wordmark and short numbered steps. It respects `NO_COLOR` and disables color when output is piped. Use `npx yoncraft --help` for flags or `npx yoncraft --version` to check the installed release.

The CI workflow is configured to smoke-test copy installs and adapter updates on Windows, macOS, and Linux with Node 22 and 26.

To install for all supported agents without prompts:

```bash
npx --yes yoncraft --target all --mode copy --yes
```

### From a local clone

macOS and Linux can use the shell installer:

```bash
git clone https://github.com/Yonas-L/yoncraft.git
cd yoncraft
./install.sh --target all --mode symlink
```

On Windows PowerShell, run the Node installer directly:

```powershell
git clone https://github.com/Yonas-L/yoncraft.git
cd yoncraft
node .\bin\yoncraft.mjs
```

Git Bash or WSL can run `./install.sh` too. Symlink mode is useful for local development; copy mode is the safer default for a normal installation.

Supported targets are `antigravity`, `claude`, `codex`, and `gemini`. To skip the chat persona, add `--no-voice`. To install without the interactive prompts, use `--yes`.

## Two project artifacts

- **Markdown** is the agent's source of truth: decisions, exact paths, and progress.
- **PDF** is the review copy for people: A4 layout with rendered Mermaid diagrams when the required tooling is available.

Export the sample guide with:

```bash
node skills/yoncraft/scripts/export-pdf.mjs examples/sample-project/YoncraftGuide.md /tmp/YoncraftGuide.pdf \
  --project "Kora Inventory" --stage "Stage 04" --status "locked"
```

The exporter uses headless Chrome or Chromium and has no npm dependencies. If `mmdc` is installed, Mermaid renders to inline SVG; `--mermaid-cdn` is another option when network access is available.

## Enforce stage gates mechanically (`check` and `hook`)

Markdown rules guide an agent, while `yoncraft check` verifies the artifacts deterministically:

```bash
npx yoncraft check            # verify YoncraftGuide.md, Mermaid diagrams, progress.md, user-stories.md
npx yoncraft check --strict   # also fail if an existing repo has no YoncraftGuide.md
npx yoncraft hook             # add pre-commit check (preserves existing hooks; --remove to uninstall)
```

If an agent tries to write and commit app code before `YoncraftGuide.md` is locked, or leaves unfilled placeholders or missing `progress.md` files, `yoncraft check` exits non-zero and blocks the commit when the hook is enabled.

## Skill safety

The CLI installs Yoncraft and, if selected, `yoncraft-voice`; it does not auto-install third-party skills. The registry marks optional specialists and fallbacks. Before adding an external skill to a project, check its exact source, review and pin a commit, and get the user's approval. Search results alone are never an install source.

## Repository layout

```text
skills/yoncraft/          Core router, stages, rules, templates, registry, scripts
skills/yoncraft-voice/    Optional chat persona
adapters/                 Persistent pointers for supported agents
examples/                 Sample guide and progress records
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) to contribute. The project is MIT licensed; see [LICENSE](./LICENSE).
