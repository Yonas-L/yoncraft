# Stage 03 — Architecture Recommendation

**Goal:** Give the user **3 concrete, distinct architecture options** — with honest tradeoffs, future scalability, and early decisions worth getting right now.

## Actions
1. **Write the Top 3 Recommended Architectures into `YoncraftGuide.md`**, comparing them side-by-side in a table + short breakdown each:
   - **Architecture pattern:** e.g., Modular Monolith vs. Separate API + SPA vs. Monorepo (and why).
   - **SDLC:** e.g., Trunk-based / GitHub Flow, TDD vs. pragmatic service tests, release cadence.
   - **Chosen stack / framework:** Exact language, backend, frontend, mobile (if planned), and why it fits the team + timeline + local hosting.
   - **Database design direction:** Engine (Postgres/MySQL/SQLite/etc.), key modeling choices, multi-tenancy strategy if needed.
   - **Performance & scaling path:** Apply `rules/performance.md` thresholds (caching/Redis, queues, read replicas, statelessness).
   - **Deployment sketch:** VPS git-pull vs. Docker + GitHub Actions vs. artifact/PaaS deploy.
   - **Security posture:** High-level notes from `rules/security.md`.
   - **Pros / Cons / Best Fit / Cost Range.**
2. **State ONE clear Best-Fit Recommendation** (do not fence-sit).
3. **List "Worth Structuring Right Early":**
   - Small decisions that are cheap today and painful to retrofit later (e.g., UUID/ULID vs. int IDs, soft deletes/audit logs, API versioning, strict env separation, auth boundary, money stored as integer minor units).
4. **Identify candidate stack skills** from `skills.yaml` (e.g., `laravel-boost` + `laravel-best-practices` + `testing-best-practices` for Laravel, `vercel-react-best-practices` for React/Next.js) so the user knows what ecosystem skills will activate once decided.
   - If the user is unsure about a high-impact tradeoff and `grill-me` is installed, use it to refine that choice; otherwise keep the stage's comparison and recommendation concise.
5. **Pause and await the user's decision.**

## Exit Gate
- Top 3 architectures, comparison matrix, best-fit recommendation, and early-structure notes written in `YoncraftGuide.md`.
- User explicitly chooses an architecture (or requests revisions) -> proceed to `stages/04-final-blueprint.md`.
