# Stage 00 — Bootstrap

**Goal:** Prepare the minimum required skills and understand an existing repo cheaply before asking discovery questions.

## Actions
1. **Check project state:**
   - Is this a **new (greenfield)** project or an **existing** codebase?
   - If **existing**: check ONLY top-level layout, package/build manifest(s), existing `AGENTS.md` / `CLAUDE.md` / `GEMINI.md` / `.agents/` / `.claude/` rules, and `YoncraftGuide.md` (if present). Do NOT read the entire codebase. If `infer-conventions` is installed, use it to capture local conventions cheaply.
   - Summarize the general idea of what is already built in <= 6 bullets.
2. **Check available skills against `skills.yaml`:**
   - Run `scripts/check-skills.sh` (if shell is available) or inspect the host's active skills directory.
   - Report a compact table: `Job | Available | Missing (Optional) | Fallback`.
   - Note host-specific items (e.g., `agy-fast` is Antigravity-only; `caveman` is optional).
3. **Supply-chain gate before any install:**
   - NEVER auto-install skills discovered from search results.
   - For any missing skill the user might want, present the exact source repo + why it helps + fallback, and wait for **explicit user approval** before installing.
4. **Check PDF capability:**
   - Confirm whether headless Chrome / Playwright is available to export `templates/pdf-template.html` to A4 PDF (or if `manual-creation` / `laravel-pdf` is present).

## Exit Gate
- Existing guidelines/skills discovered (or confirmed greenfield).
- Skill readiness reported and any approved installs completed (or fallbacks accepted).
- Proceed to `stages/01-why-we-are-here.md`.
