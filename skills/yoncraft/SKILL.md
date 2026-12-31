---
name: yoncraft
description: >-
  Guide new software projects and substantial redesigns through discovery, feasibility,
  architecture, and staged implementation. Resume projects that use YoncraftGuide.md.
  For a scoped change in an existing project, follow its current plan without restarting
  completed stages.
---

# yoncraft — Software Project Workflow

Use this workflow for new projects, substantial redesigns, and projects already tracking work with `YoncraftGuide.md`. Keep the user's requested scope; a small fix does not need the full planning cycle.

## Start or resume

- **Guide exists:** Read its status and active stage. During implementation, read the active domain's `SKILL.md` and `progress.md` if present; inspect more of the repository only when the task requires it.
- **Guide is missing:** For a new project or major redesign, begin with `stages/00-bootstrap.md`. For a scoped task in an existing project, inspect only relevant project guidance and files, then do the task directly.
- Read one stage file when entering that stage. Do not preload stages or rules.
- Stop at the decision gates in each stage and wait for the user's input before advancing.

## Lifecycle

| Stage | File | Outcome |
| --- | --- | --- |
| 00 Bootstrap | `stages/00-bootstrap.md` | Map repo guidance, check skills, identify available PDF tooling |
| 01 Discovery | `stages/01-why-we-are-here.md` | Record the problem and alternatives in `YoncraftGuide.md`; deliver a discovery PDF |
| 02 Feasibility | `stages/02-feasibility.md` | Assess cost, risks, gaps, and diagrams |
| 03 Architecture | `stages/03-architecture.md` | Compare three options and get the user's choice |
| 04 Blueprint | `stages/04-final-blueprint.md` | Lock decisions and deliver the `.md` guide plus PDF |
| 05 Scaffold and run | `stages/05-scaffold-and-run.md` | Create only needed domain guidance, then build in the defined order |

Each stage's file defines its actions and exit gate. Do not skip an unanswered user decision.

## Load rules only when relevant

| Work | Read |
| --- | --- |
| UI, frontend, styling, or landing page | `rules/yoclinup.md` and `benchmarks/README.md` |
| Code structure or refactoring | `rules/engineering.md` |
| Backend, API, or test scenarios | `rules/backend-and-qa.md` |
| Architecture, query load, or scaling | `rules/performance.md` |
| Auth, inputs, infrastructure, or deployment | `rules/security.md` |

## Working rules

- Treat `YoncraftGuide.md` as the project decision record and domain `progress.md` as execution status. Keep both concise and current when decisions or tracked work change.
- Do not start implementation that depends on unresolved blueprint decisions. Stage 05 defines the build order.
- Use optional specialist skills only when their registry trigger matches; follow Yoncraft's local rule or fallback when one is unavailable.
- Framework skills own framework-specific idioms and tooling. Yoncraft owns lifecycle gates, project records, and its domain rules. If they conflict with a user-approved decision, surface the conflict before changing the decision.
- Never install an external skill from search results. Check `skills.yaml`; use an exact reviewed source and pinned commit, get explicit user approval, or use the listed fallback.
- Report only verification actually performed. Record the command or scenario and its result when updating progress.
- Run `npx --no-install yoncraft check` (when available) before committing or advancing past Stage 04 to verify guide and progress gates mechanically.
