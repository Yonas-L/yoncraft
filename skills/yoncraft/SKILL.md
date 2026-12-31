---
name: yoncraft
description: >-
  Gated, token-lean software engineering operating system that orchestrates existing skills
  from idea discovery through feasibility, architecture, locked blueprint (.md + .pdf),
  hierarchical SKILL.md/progress.md scaffolding, strict build order, anti-slop frontend
  (yoclinup.md), dynamic user-story backend, real scenario testing, scalability, and security.
---

# yoncraft — Engineering Orchestrator

**Principle:** The problem is beyond prompts — it is guidance and decisions. Orchestrate existing best-in-class skills. Never dump whole repos into context. Never write app code before decisions are locked.

## 1. Resume & Token Rule (Run First, Every Session)
1. Check if `YoncraftGuide.md` exists in the project root.
   - **Exists:** Read `YoncraftGuide.md` (status header + active stage) and ONLY the relevant folder's `progress.md`. Do NOT re-analyze the entire codebase.
   - **Missing:** Start at Stage `00` (`stages/00-bootstrap.md`).
2. Load **only** the single active stage file and the domain rule file(s) needed for the current task. Never preload all stages or rules at once.
3. Prefer deterministic tools/scripts and narrow symbol/path searches over full-file reads.

## 2. Dual-Artifact Contract
- **`.md` files = for AI agents:** terse tables, exact paths, checklists, hard gates, zero prose fluff.
- **`.pdf` files = for the human:** editorial HTML -> A4 PDF (`templates/pdf-template.html`) with rendered Mermaid SVG diagrams, open white layout, zero border-on-border boxes, zero emojis, zero AI slop.

## 3. Lifecycle Stages & Hard Gates

Load the active file from `stages/` ONLY when entering that stage:

| Stage | File | Exit Gate (Do NOT advance without it) |
| :--- | :--- | :--- |
| `00` Bootstrap | `stages/00-bootstrap.md` | Existing repo rules mapped; `skills.yaml` checked; user approves any install |
| `01` Why We Are Here | `stages/01-why-we-are-here.md` | Discovery Q&A + competitor scan done; initial `YoncraftGuide.md` + PDF delivered; user answered |
| `02` Feasibility | `stages/02-feasibility.md` | Infra/budget/OSS/expansion Q&A done; gaps & overhead audited; Mermaid diagrams rendered; user reviewed |
| `03` Architecture | `stages/03-architecture.md` | Top 3 architectures written in `YoncraftGuide.md`; user chose one |
| `04` Final Blueprint | `stages/04-final-blueprint.md` | All decisions locked (stack, DB, repo, branch protection, CI/CD, deploy) in final `.md` + `.pdf`; user confirmed zero AI slop |
| `05` Scaffold & Run | `stages/05-scaffold-and-run.md` | Hierarchical `SKILL.md` + `progress.md` created; strict build order enforced |

## 4. Strict Build Order (Stage 05)
Never skip ahead to frontend UI before foundations are confirmed:
1. Hosting & environments (`dev` -> `staging` -> `prod`)
2. GitHub repo / org setup, branch protection, CI/CD
3. Database design & ERD (iterate until confirmed)
4. Backend core & services (driven by dynamic `user-stories.md` + test cases)
5. API structuring & contract docs
6. Frontend (`rules/yoclinup.md` mandatory), SEO, admin panel (if required), extras

## 5. Domain Rules (Load On Demand)

| Trigger | Load |
| :--- | :--- |
| Any UI / frontend / styling / landing page | `rules/yoclinup.md` + `benchmarks/README.md` |
| Writing or refactoring code | `rules/engineering.md` |
| Backend services, APIs, user stories, tests | `rules/backend-and-qa.md` |
| Architecture, queries, caching, traffic > threshold | `rules/performance.md` |
| Auth, inputs, APIs, headers, infra, deployment | `rules/security.md` |

## 6. External Skill Precedence & Supply-Chain Gate
- **Registry:** See `skills.yaml` for required, optional, host-only, and stack skills.
- **Security:** NEVER auto-install skills discovered via search results. Only install from exact reviewed source repos (pinned commit SHA) after explicit user approval. Always use the listed fallback if declined.
- **Precedence:** Stack skills (e.g., Laravel Boost, `vercel-react-best-practices`) own framework idioms, CLI generators, and test runners. **yoncraft** owns lifecycle gates, `YoncraftGuide.md`, `progress.md`, `yoclinup.md`, SRP/modularity, performance, and security. If a stack skill conflicts with a locked decision, stop and ask the user.

## 7. Single vs. Multi-Agent Execution
- **Single agent (default):** Sequential dependent work, small edits (<= 3 files), stage Q&A, tightly coupled migrations.
- **Multi-agent / subagents:** Independent parallel work (e.g., competitor research + repo audit, isolated frontend/backend modules after API contract lock, bulk visual QA / screenshot audits to avoid polluting main context). Keep subagent outputs concise and text-only.

## 8. Continuous Sync
After completing any meaningful task:
1. Update the nearest folder's `progress.md` checklist.
2. Update `YoncraftGuide.md` if any decision, user story, dependency, or discovered framework skill changed.
3. Never claim "done" or "fixed" without executing the relevant test/build/check and reporting exact evidence.
