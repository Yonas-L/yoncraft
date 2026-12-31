# Changelog

All notable changes to `yoncraft` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0] - 2026-12-31

### Added
- Deterministic gate checker (`yoncraft check [--dir <path>] [--strict]`) via `skills/yoncraft/scripts/gate-check.mjs`: verifies `YoncraftGuide.md` stage progression, unfilled placeholders, Mermaid diagrams, Stage 04 lock before app code, domain `progress.md`, and `backend/user-stories.md`.
- Safe git pre-commit hook installer (`yoncraft hook [--strict] [--remove]`): appends/removes a fenced yoncraft check block without overwriting existing hooks.
- Automated smoke tests for `yoncraft check` and `yoncraft hook` inside `smoke-install.mjs`.

## [2.0.1] - 2026-12-31

### Changed
- Added a copy-paste **Quick start with your agent** prompt to `README.md`.
- Added the interactive CLI preview screenshot (`assets/cli-preview.png`) using an absolute raw GitHub URL so it renders on both GitHub and npm.

## [2.0.0] - 2026-12-31

### Breaking Changes
- Raised minimum Node.js engine requirement from `>=18` to `>=22` to match supported LTS releases tested in CI.

### Added
- A branded, color-safe YONCRAFT CLI header, numbered setup prompts, `--version`, and a cross-platform smoke check for copy installs and adapter updates.
- Windows Chrome/Edge discovery, safe file URLs, and input/output collision protection in the PDF exporter.
- Least-privilege CI permissions and macOS/Linux/Windows installer smoke coverage on supported Node LTS versions.
- Provenance note for the current `benchmarks/do` and `benchmarks/dont` WebP reference set.

### Changed
- Pinned GitHub Actions to reviewed commit SHAs and pinned the CI YAML parser.
- Removed Chrome's `--no-sandbox` flag and pinned the optional Mermaid CDN renderer to a patched release.
- Aligned skill registry and security contribution rules around reviewed commit SHAs and user approval.
- Made adapter updates staged and recoverable, with malformed marker blocks rejected before changing user files.

## [1.1.1] - 2026-12-31

### Changed
- Rewrote `README.md` with a personal explanation of why `yoncraft` exists, how staged context saves tokens, and how optional skill influences (`grill-me`, `awwwards`, `jury`) fit without bundling third-party instructions.
- Added platform-specific install commands for macOS/Linux (`npx yoncraft`), Windows PowerShell (`npx.cmd yoncraft`), Windows CMD (`npx yoncraft`), and local Windows clones (`node .\bin\yoncraft.mjs`).
- Clarified optional skill routing across `SKILL.md`, `skills.yaml`, `01-why-we-are-here.md`, and `03-architecture.md` (reserving `grill-me` for deeper interviews / unresolved choices).
- Normalized `package.json` `bin` path (`bin/yoncraft.mjs`) via `npm pkg fix`.

## [1.1.0] - 2026-12-31

### Added
- Zero-dependency `npx` / `npm` interactive installer (`bin/yoncraft.mjs` + `package.json`): choose agent targets, optional `yoncraft-voice` chat persona, `copy` vs. `symlink` mode (auto-defaults to `copy` for `npx` cache safety), and idempotent global adapter blocks (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`).
- Full non-interactive flags (`--target`, `--no-voice`, `--mode`, `--adapters`, `--force`, `--dry-run`, `--yes`).

### Changed
- Tightened `skills/yoncraft/SKILL.md` routing and wording so scoped changes in existing projects follow existing guidance directly without restarting completed planning stages.

## [1.0.0] - 2026-12-31

### Added
- **Two cross-agent skills:**
  - `yoncraft`: gated, token-lean engineering lifecycle orchestrator (`SKILL.md` at 70 lines).
  - `yoncraft-voice`: opt-in chat persona (direct, minimal, enthusiastic, lightly sarcastic, adaptive technical/plain-English, playful pushback on vague big decisions; chat-only boundary).
- **6 gated lifecycle stages:** `00-bootstrap` -> `01-why-we-are-here` -> `02-feasibility` -> `03-architecture` -> `04-final-blueprint` -> `05-scaffold-and-run`.
- **5 domain rulebooks:** `yoclinup.md` (strict frontend anti-slop), `engineering.md` (SRP, modularity, why-comments), `backend-and-qa.md` (dynamic user stories, service test gate, human scenarios), `performance.md` (scale thresholds, N+1, Redis/caching, admin/SEO flags), and `security.md`.
- **Skill registry & supply-chain policy (`skills.yaml`):** zero auto-install from search results; pinned repo/commit policy; integrates global UI/QA/discovery skills (`impeccable`, `ui-ux-pro-max`, `awwwards`, `design-taste-frontend`, `jury`, `shadcn`, `grill-me`, `grill-with-docs`, `infer-conventions`, `find-skills`, `manual-creation`, optional `caveman`, Antigravity-only `agy-fast`) and stack skills (Laravel Boost, `laravel-best-practices`, `testing-best-practices`, `laravel-audit`, `laravel-pdf`, `socialite-development`, `vercel-react-best-practices`).
- **Dual-artifact workflow:** machine-readable `.md` for agents + zero-dependency `scripts/export-pdf.mjs` (Markdown -> editorial HTML -> headless Chrome A4 PDF with Mermaid support).
- **Templates & worked example:** `YoncraftGuide`, `progress`, `user-stories`, `domain-skill`, `pdf-template.html`, plus `examples/sample-project/`.
- **UI visual benchmarks:** 43 optimized WebP reference screenshots (`14 do/` + `29 dont/`, 2.10 MB total, 94.5% smaller than raw PNGs).
- **Cross-agent installer & adapters:** `install.sh` (`antigravity | claude | codex | gemini | all`) and root adapters (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`).
- **Validator & CI:** `scripts/validate-skill.sh`, `scripts/check-skills.sh`, and `.github/workflows/validate.yml`.
- **OSS community files:** `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, issue forms, and PR template.
