# yoncraft

**AI can do much more. The problem is beyond prompts — it is guidance and decisions.**

Tired of AI agents jumping straight into code before understanding what you're even building?
Tired of burning tokens while your agent re-reads the entire repo every chat, skips tests, ignores security, and hands you the same glowing purple card-on-card "System Live" UI?

**`yoncraft` fixes that.**

It is an open-source engineering workflow that teaches **Antigravity, Claude Code, Codex, and Gemini CLI** to think and build like a real software engineer — asking the right questions first, making real architecture decisions, orchestrating the best existing skills, tracking progress cleanly, and refusing to ship AI slop.

Use the full lifecycle for a new project or substantial redesign. For a scoped change in an existing project, resume from its guide and active progress instead of restarting completed planning stages.

---

## What's Inside (Two Skills)

| Skill | Purpose |
| :--- | :--- |
| **`yoncraft`** | Gated lifecycle orchestrator: Discovery -> Feasibility -> Architecture (Top 3) -> Locked Blueprint (`.md` + `.pdf`) -> Hierarchical `SKILL.md` + `progress.md` tree, plus strict rules for UI (`yoclinup.md`), backend QA, modularity, scalability, and security. |
| **`yoncraft-voice`** | Opt-in chat persona: human, direct, minimal, enthusiastic, lightly sarcastic, adaptive (technical vs. plain-English metaphors). Stays in **chat only** — never leaks into code, commits, specs, or PDFs. |

---

## Why Dual Artifacts (`.md` + `.pdf`)

- **`.md` is for the AI agent** — terse tables, exact paths, checklists, and explicit gates. Built for low tokens and zero ambiguity.
- **`.pdf` is for the human** — clean editorial HTML-to-A4 export with rendered Mermaid SVG diagrams, open whitespace, zero border-on-border boxes, and zero AI slop.

---

## Lifecycle at a Glance

```mermaid
flowchart LR
    S0["00 Bootstrap<br/>Check skills & repo"] --> S1["01 Why We Are Here<br/>Problem, market, PDF"]
    S1 --> S2["02 Feasibility<br/>Budget, infra, diagrams"]
    S2 --> S3["03 Architecture<br/>Top 3 options"]
    S3 --> S4["04 Final Blueprint<br/>Locked MD + PDF"]
    S4 --> S5["05 Scaffold & Run<br/>SKILL.md + progress.md tree"]
```

No jumping to frontend before foundations are locked:
**hosting -> dev/staging -> GitHub/CI/CD -> DB design & ERD -> backend (dynamic user stories + tests) -> API -> frontend (`yoclinup.md`) / SEO / extras.**

---

## Quick Install

### Interactive (recommended — zero clone needed)
```bash
npx github:Yonas-L/yoncraft
```
*(Prompts you for: which agent(s) to install for, whether to include `yoncraft-voice`, `copy` vs. `symlink`, and whether to persist pointers in global `AGENTS.md` / `CLAUDE.md` / `GEMINI.md`.)*

Once published to npm, the same command works as:
```bash
npx yoncraft
```

Non-interactive flags (for scripts / power users):
```bash
npx github:Yonas-L/yoncraft --target antigravity,claude --no-voice --adapters --yes
npx github:Yonas-L/yoncraft --dry-run --target all
```

### From a local git clone (best for contributors / symlink mode)
```bash
git clone https://github.com/Yonas-L/yoncraft.git
cd yoncraft

# Pick one or more targets: antigravity | claude | codex | gemini | all
./install.sh --target all --mode symlink
```

To install only the engineering skill (without `yoncraft-voice`):

```bash
./install.sh --target claude --mode copy --no-voice
```

To persist **`yoncraft-voice`** and the **`yoncraft`** pointer on new chats, either choose **yes** in the interactive installer (`--adapters`) or copy the matching adapter from `adapters/` into your project or global agent instructions:

- `adapters/AGENTS.md` -> Codex / Antigravity / generic agents
- `adapters/CLAUDE.md` -> Claude Code
- `adapters/GEMINI.md` -> Gemini CLI

---

## Repository Structure

```text
yoncraft/
├── README.md
├── CONTRIBUTING.md
├── LICENSE
├── install.sh
├── .github/workflows/         # Automated validation CI
├── adapters/                  # Thin root-rule pointers (AGENTS, CLAUDE, GEMINI)
├── examples/                  # Sample completed YoncraftGuide.md + progress.md
└── skills/
    ├── yoncraft/
    │   ├── SKILL.md           # Lean core orchestrator (always loaded)
    │   ├── skills.yaml        # Pinned, evidence-based skill registry + fallbacks
    │   ├── stages/            # 00-bootstrap -> 05-scaffold-and-run (on-demand)
    │   ├── rules/             # yoclinup, engineering, backend-and-qa, performance, security
    │   ├── templates/         # Guide, progress, user stories, domain skill, HTML->PDF
    │   ├── benchmarks/        # ui/do/ & ui/dont/ visual reference library spec
    │   └── scripts/           # check-skills.sh, export-pdf.mjs, validate-skill.sh
    └── yoncraft-voice/
        └── SKILL.md           # Opt-in chat persona (persists across new chats)
```

## Export Any `.md` Guide to Clean A4 PDF

```bash
node skills/yoncraft/scripts/export-pdf.mjs examples/sample-project/YoncraftGuide.md /tmp/YoncraftGuide.pdf \
  --project "Kora Inventory" --stage "Stage 04" --status "locked"
```

Uses headless Chrome/Chromium directly (zero npm dependencies). If `mmdc` (`@mermaid-js/mermaid-cli`) is installed, Mermaid blocks render to offline inline SVG; or pass `--mermaid-cdn` to render via Mermaid in headless Chrome.

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). See a worked example in [examples/sample-project/YoncraftGuide.md](./examples/sample-project/YoncraftGuide.md).

---

## Skill Supply-Chain Security

`yoncraft` **never auto-installs arbitrary skills from search results**. Lookalike/malicious packages have targeted skill registries before. Every external skill in `skills/yoncraft/skills.yaml` lists:
- exact source repository,
- review/pin policy (pin a reviewed commit SHA),
- explicit user approval before installation,
- a built-in fallback if skipped.

---

## License

MIT — see [LICENSE](./LICENSE).
