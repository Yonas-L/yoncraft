# Stage 05 — Scaffold, Hierarchical Memory & Build Execution

**Goal:** Turn the locked blueprint into a clean project folder hierarchy where **every major folder has its own `SKILL.md` and `progress.md`** — so future sessions never re-analyze the entire codebase.

## Actions
1. **Scaffold the project folder structure** matching the locked Stage 04 architecture (only create folders actually needed by the project).
2. **Place hierarchical `SKILL.md` + `progress.md` in each active domain folder** (using `templates/domain-skill.template.md` and `templates/progress.template.md`):
   - `infra/` (or `deploy/`): hosting, environments, Docker/CI/CD, backup rules
   - `database/`: ERD, migrations, indexing, N+1 prevention, backup strategy
   - `backend/`: framework skill pointer (e.g., Laravel Boost), `user-stories.md`, service/test rules, SRP
   - `api/` (if separate or versioned): contract, auth, validation, rate limits, error format
   - `frontend/` (when ready): **`rules/yoclinup.md` mandatory pointer**, active UI skill (`impeccable` / `ui-ux-pro-max`), responsive & accessibility rules
   - `security/`: framework- & infra-specific checklist from `rules/security.md`
   - `qa/` (or inside `backend/` + `frontend/`): SDLC/TDD mode, scenario test checklist
   - Update root `AGENTS.md` / `CLAUDE.md` / `GEMINI.md` to point to `YoncraftGuide.md` + domain `SKILL.md` files.
3. **Activate approved stack skills** (only after user approval + pinned commit rule in `skills.yaml`). Record them inside `YoncraftGuide.md` and the matching domain `SKILL.md`.
4. **Announce readiness and start with step 1 of the strict build order — NEVER jump to frontend first:**
   1. Hosting & environments (`dev` -> `staging` -> `prod`)
   2. GitHub repo, org config, branch protections, CI/CD
   3. **Database design & ERD diagram** (Mermaid `erDiagram`) — iterate until user confirms
   4. **Backend development** — create `backend/user-stories.md` first (from `templates/user-stories.template.md`), implement story by story with tests (`rules/backend-and-qa.md`), check off in `backend/progress.md`
   5. API structuring & contract verification
   6. **Frontend** (only after API/contracts are ready) — load `rules/yoclinup.md` + visual benchmarks first
   7. SEO, admin panel (if flagged required), performance checks, security audit, real scenario QA
5. **Living lifecycle rule:**
   - User stories are **dynamic** — they can be added, split, or modified at any point in the SDLC. Update `user-stories.md` and `progress.md` immediately when they change.
   - If a plan changes or a new framework skill is discovered mid-build, update `YoncraftGuide.md` and note *why* in the changelog.
   - Decide per task: single agent vs. parallel subagents (keep subagent reports concise and text-only).

## Continuous Resume Loop (Every Next Session)
1. Read `YoncraftGuide.md` status section.
2. Read ONLY the active domain's `SKILL.md` + `progress.md`.
3. Execute the next unchecked item.
4. Run real verification (tests/build/scenario).
5. Tick the item in `progress.md` and report concise evidence.
