# UI Visual Benchmarks (`do/` vs `dont/`)

Curated screenshot library referenced by `rules/yoclinup.md` before frontend design begins.

## Folder Convention
- **`do/`** — Clean, well-aligned, restrained real-world UI examples (2–3 colors, clear hierarchy, open spacing, mobile-first clarity).
- **`dont/`** — AI slop examples to avoid (card-on-card nesting, border-on-border boxes, neon gradients, fake pulsing "System Live" badges, cramped/misaligned grids, nested helper text walls).

## How Agents Should Use These Images (Works With Any Filename)
- Filenames do **not** have to be descriptive yet — inspect the actual images inside `do/` and `dont/` visually to learn what to replicate and what to avoid.
- **Token hygiene rule:** Never load the entire `do/` or `dont/` folder into the main conversation context.
  - Small/fresh session: open **1–2 images from `do/`** and **1–2 images from `dont/`**.
  - Full library pass or long session: delegate visual inspection to a **read-only subagent** that views the images and returns **text-only** concrete Do/Don't rules.

## Optional Future Structure
When ready to organize, rename images to lowercase kebab-case by screen type (e.g., `do/dashboard-clean.png`, `dont/dashboard-card-on-card.png`) so agents can select matching examples before opening them.

## Asset Provenance
Use original mockups or images with clear redistribution rights. For third-party material, record the source, creator, and license or permission in this folder. A publicly viewable website screenshot is not automatically licensed for redistribution.

- **Current set (`do/do-01.webp`..`do-14.webp`, `dont/dont-01.webp`..`dont-29.webp`):** Maintainer-confirmed original/permission-cleared visual reference set converted to WebP for repository distribution. Report any takedown or attribution concern privately via `SECURITY.md` or by opening an issue.
