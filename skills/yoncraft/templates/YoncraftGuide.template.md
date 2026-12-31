# YoncraftGuide.md — Project Source of Truth

> **Agent instruction:** Read this file + ONLY the active domain's `progress.md` before doing work. Never re-analyze the entire repo on resume.
> **Dual artifact:** Keep this `.md` terse and machine-readable for AI agents. Export the `.pdf` companion from `templates/pdf-template.html` for human review.

## Status Header
- **Project:** `<name>`
- **Type:** `greenfield | existing`
- **Active Stage:** `00 | 01 | 02 | 03 | 04 | 05`
- **Last Updated:** `<YYYY-MM-DD>`
- **PDF Companion:** `<docs/YoncraftGuide.pdf>`
- **Status:** `draft | awaiting-user-approval | locked | executing`

## Active Skills Registry
| Role | Skill / Tool | Source / Pin | Status |
| :--- | :--- | :--- | :--- |
| Orchestrator | `yoncraft` | local/installed | active |
| Chat Voice | `yoncraft-voice` | local/installed | optional |
| Stack Skill | `<e.g. laravel-boost>` | `<exact repo @ sha>` | `<pending/active>` |
| UI Skill | `<impeccable / ui-ux-pro-max>` | `<exact repo @ sha>` | `<pending/active>` |

---

## Stage 01 — Why We Are Here
- **Problem:** `<concise statement>`
- **Target Users & Segments:** `<roles, B2B/B2C, tech level>`
- **Geography & Compliance:** `<local (country) / international; regulations, payments, language>`
- **MVP Required?:** `yes | no`
- **Delivery Timeline:** `<date / duration>`
- **Market / Competitor Summary:**
  | Solution | Approach | Strengths | Gaps / Opportunity |
  | :--- | :--- | :--- | :--- |
  | `<name>` | `<summary>` | `<pros>` | `<gaps>` |

## Stage 02 — Feasibility
- **Verdict:** `feasible | feasible-with-adjustments | high-risk`
- **Budget & Hosting:** `<infra, dev, target monthly cost>`
- **Team & Comms:** `<solo/team, workflow>`
- **GitHub / Repo:** `<setup?, personal/org, private/public>`
- **Expansion Roadmap:** `<web -> mobile/desktop/API>`
- **Product Flags:** Admin panel: `yes/no` | SEO: `yes/no` | Peak concurrent: `<N>` | Redis: `yes/no`
- **Gaps Found:** `- <gap>`
- **Unnecessary Overhead Cut:** `- <what we removed and why>`
- **System Diagrams (Mermaid):**
  ```mermaid
  flowchart LR
      User["User"] --> App["App"]
      App --> DB[("Database")]
  ```

## Stage 03 — Architecture Options (Top 3)
| Option | Pattern | Stack | DB | Deploy | Scale Ceiling | Est. Cost | Fit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| A | | | | | | | |
| B | | | | | | | |
| C | | | | | | | |

- **Recommended Option:** `<A/B/C + 1-2 line why>`
- **Worth Structuring Right Early:** `- <decision>`

## Stage 04 — Locked Blueprint (Final Decisions)
- **Architecture:** `<monolith / modular monolith / separate / monorepo>`
- **Stack & Versions:** `<framework, language, frontend, mobile>`
- **Database Engine & Modeling:** `<engine, ID strategy, multi-tenancy, backups>`
- **SDLC & Testing:** `<branch strategy, TDD/service tests, CI checks>`
- **GitHub & Branch Protection:** `<org/repo layout, rules>`
- **Environments:** `dev -> staging -> prod`
- **Deployment Method:** `<Docker + GH Actions / VPS git pull / artifact>` + rollback plan
- **Security & Performance Baseline:** `<key controls>`

## Stage 05 — Execution Index (Domain Folders)
| Domain | `SKILL.md` Path | `progress.md` Path | Status |
| :--- | :--- | :--- | :--- |
| Infra / Deploy | `infra/SKILL.md` | `infra/progress.md` | `pending` |
| Database / ERD | `database/SKILL.md` | `database/progress.md` | `pending` |
| Backend | `backend/SKILL.md` | `backend/progress.md` | `pending` |
| API | `api/SKILL.md` | `api/progress.md` | `pending` |
| Frontend | `frontend/SKILL.md` | `frontend/progress.md` | `pending` |
| Security / QA | `security/SKILL.md` | `security/progress.md` | `pending` |

## Change Log (Living Decisions)
| Date | Change | Reason |
| :--- | :--- | :--- |
| `<YYYY-MM-DD>` | Initialized guide | Stage 01 discovery |
