# Stage 04 — Final Decision & Locked Blueprint

**Goal:** Lock every architectural, repo, deployment, database, security, and skill decision into the **final source of truth** (`.md` for AI agents + `.pdf` for the human).

## Actions
1. **Incorporate the user's Stage 03 answers** and resolve any remaining open decisions.
2. **Update `YoncraftGuide.md` with the Locked Blueprint:**
   - Architecture (monolith / modular monolith / separate / microservices / monorepo).
   - GitHub setup: org vs. personal, repository layout, branch strategy, branch protection rules, PR checks.
   - Environments: `dev` -> `staging` -> `prod`, secret management, backups.
   - Deployment method: artifact deploy vs. VPS git pull vs. Docker + GitHub Actions CI/CD (with rollback step).
   - Framework & language versions.
   - Database engine & high-level schema strategy.
   - SDLC & testing mode (TDD or service-first tests, CI gate).
   - Product scope flags: Admin panel (`yes/no`), SEO (`yes/no`), multi-platform roadmap, concurrency target, Redis/caching (`yes/no/deferred`).
   - Active external & stack skills recorded (exact repo + pinned commit policy).
   - Finalized Mermaid diagrams (architecture, deployment/CI/CD pipeline, high-level data flow).
3. **Anti-slop quality audit on content:**
   - No filler paragraphs, no buzzword soup, no contradictions between sections, no missing answers from Stages 01–03.
   - Check every diagram renders cleanly (no syntax errors, no ASCII fallbacks).
4. **Generate the Final Blueprint PDF** via `node scripts/export-pdf.mjs YoncraftGuide.md docs/YoncraftGuide.pdf --stage "Stage 04" --status "locked"` (editorial A4 via `templates/pdf-template.html`, inline Mermaid SVGs via `mmdc` or `--mermaid-cdn`, clean typography, running header/footer, page numbers).
5. **Present both files (`.md` + `.pdf`) and wait for explicit user confirmation.**

## Exit Gate
- Final `YoncraftGuide.md` and Final Blueprint `.pdf` delivered.
- User confirms diagrams & content are clean, accurate, and zero AI slop -> proceed to `stages/05-scaffold-and-run.md`.
