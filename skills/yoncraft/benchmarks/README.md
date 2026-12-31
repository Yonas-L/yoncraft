# UI Visual Benchmarks (`do/` vs `dont/`)

Curated screenshot pairs referenced by `rules/yoclinup.md` before frontend design begins.

## Folder Convention
- **`do/`** — Clean, well-aligned, restrained real-world UI examples (2–3 colors, clear hierarchy, open spacing, mobile-first clarity).
- **`dont/`** — AI slop examples to avoid (card-on-card nesting, border-on-border boxes, neon gradients, fake pulsing "System Live" badges, cramped/misaligned grids, nested helper text walls).

## Naming Convention
Use descriptive lowercase kebab-case so agents pick **only the relevant 1–2 pairs**:
- `do/dashboard-clean-hierarchy.png` / `dont/dashboard-card-on-card-slop.png`
- `do/landing-restrained-palette.png` / `dont/landing-neon-pulse-slop.png`
- `do/form-mobile-first.png` / `dont/form-cluttered-overexplained.png`

## Token Hygiene Rule
- Do NOT load the entire folder into context.
- Inspect at most **1–2 relevant pairs** before starting a new UI module.
- In long sessions or multi-screen audits, delegate screenshot inspection to a read-only subagent returning **text-only** design notes.
