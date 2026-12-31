# YoncraftGuide.md — Sample Project (Kora Inventory)

> Example completed guide showing what an agent reads on resume (`.md`) and exports to PDF (`scripts/export-pdf.mjs`).

## Status Header
- **Project:** `Kora Inventory`
- **Type:** `greenfield`
- **Active Stage:** `05`
- **Last Updated:** `2026-12-31`
- **PDF Companion:** `docs/YoncraftGuide.pdf`
- **Status:** `executing`

## Active Skills Registry
| Role | Skill / Tool | Source / Pin | Status |
| :--- | :--- | :--- | :--- |
| Orchestrator | `yoncraft` | local/installed | active |
| Chat Voice | `yoncraft-voice` | local/installed | active |
| Stack Skill | `laravel-boost` + `laravel-best-practices` | verified repo (approve + pin) | active |
| Testing | `testing-best-practices` + Pest | verified repo (approve + pin) | active |
| UI Skill | `impeccable` (+ `yoclinup.md`) | verified repo (approve + pin) | active |

---

## Stage 01 — Why We Are Here
- **Problem:** Small retail shops lose track of stock across cash sales, credit sales, and returns using spreadsheets and paper notebooks.
- **Target Users & Segments:** Shop owners, cashiers, and accountants (non-technical, mobile + desktop).
- **Geography & Compliance:** Local — Ethiopia (ETB currency, Amharic + English labels, unreliable mobile internet considerations, local receipt compliance).
- **MVP Required?:** `yes` (launch in 6 weeks)
- **Market / Competitor Summary:**
  | Solution | Approach | Strengths | Gaps / Opportunity |
  | :--- | :--- | :--- | :--- |
  | Paper / Excel | Manual ledgers | Free, familiar | Error-prone, no stock alerts, no multi-user audit |
  | Global POS SaaS | Cloud USD subscription | Polished features | Expensive FX billing, poor offline tolerance, weak Amharic UX |

## Stage 02 — Feasibility
- **Verdict:** `feasible-with-adjustments`
- **Budget & Hosting:** Single VPS ($12–$24/mo) + automated daily off-site DB backup + Cloudflare free tier.
- **Team & Comms:** Solo founder + AI agent; GitHub Issues + `progress.md`.
- **GitHub / Repo:** Private repo under personal account (`main` protected, PR checks).
- **Expansion Roadmap:** Web app first -> PWA mobile -> native app only if offline demand justifies it.
- **Product Flags:** Admin panel: `yes` (role-based) | SEO: `no` (private app) | Peak concurrent: `~40` | Redis: `deferred` (use DB queue/cache for MVP; enable Redis past ~50 concurrent)
- **Gaps Found:** Off-site backup restore test missing; mandatory first-login password change needed for staff accounts.
- **Unnecessary Overhead Cut:** Removed microservices, Kubernetes, and day-one Redis cluster (overkill for ~40 concurrent users).
- **System Diagram:**
  ```mermaid
  flowchart LR
      Staff["Owner / Cashier"] --> CF["Cloudflare Edge"]
      CF --> App["Laravel Modular Monolith"]
      App --> DB[("PostgreSQL")]
      App --> Queue["DB Queue Worker"]
  ```

## Stage 03 — Architecture Options (Top 3)
| Option | Pattern | Stack | DB | Deploy | Scale Ceiling | Est. Cost | Fit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| A | Modular Monolith | Laravel + React (Vite) | PostgreSQL | Docker + GH Actions | ~300 concurrent (1 VPS) | $12–$24/mo | **Best Fit** |
| B | Separate Microservices | Go + Next.js | PostgreSQL + Redis | Cloud Containers | 1000+ concurrent | $80+/mo | Overkill for MVP |
| C | Serverless SPA | Next.js + Supabase | Managed Postgres | Vercel + Supabase | ~200 concurrent | $25–$45/mo | FX/vendor lock risk |

- **Recommended Option:** Option A — fastest delivery, strong Laravel ecosystem skills, low ops cost, clean seams to scale later.
- **Worth Structuring Right Early:** Store money in integer minor units (cents/santim), immutable stock ledger entries, ULIDs on public endpoints, strict role + shop ownership checks.

## Stage 04 — Locked Blueprint (Final Decisions)
- **Architecture:** Modular monolith (separate `backend/` API + `frontend/` SPA inside one monorepo).
- **GitHub & Branch Protection:** Private monorepo, `main` protected, required CI tests + build before merge.
- **Environments:** `dev` -> `staging` -> `prod`.
- **Deployment Method:** Docker images built in GitHub Actions -> deployed to VPS over SSH with health check and rollback tag.
- **SDLC & Testing:** Feature/service tests required per user story (Pest) + human scenario tests before marking done.
- **Security & Performance Baseline:** Sanctum auth, CSRF + CORS allowlist, rate-limited login/API, parameterized Eloquent queries, eager loading (no N+1), daily encrypted Postgres backups.

## Stage 05 — Execution Index
| Domain | `SKILL.md` Path | `progress.md` Path | Status |
| :--- | :--- | :--- | :--- |
| Infra / Deploy | `infra/SKILL.md` | `infra/progress.md` | `done` |
| Database / ERD | `database/SKILL.md` | `database/progress.md` | `done` |
| Backend | `backend/SKILL.md` | `backend/progress.md` | `in-progress` |
| API | `api/SKILL.md` | `api/progress.md` | `pending` |
| Frontend | `frontend/SKILL.md` | `frontend/progress.md` | `pending` |
| Security / QA | `security/SKILL.md` | `security/progress.md` | `pending` |
