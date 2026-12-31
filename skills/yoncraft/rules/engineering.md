# engineering.md — Code Quality, Modularity & Comments

Applies to all code written or refactored across backend, frontend, infra, and scripts.

## 1. Structure & Modularity
- **Single Responsibility Principle (SRP):** One file/module/class/function = one clear job. Never dump routing, validation, business logic, DB queries, and formatting into one giant file or mega-function.
- **Decompose by trigger:** Split a function or component when it mixes distinct responsibilities, exceeds readable screen length, or needs independent testing — not prematurely into 50 one-line wrappers.
- **Reuse before inventing:** Search existing helpers/components in the repo first. Extract shared logic only when genuinely reused (rule of ~2–3 real uses).
- **Explicit boundaries:** Separate transport/HTTP/UI layers from domain logic and persistence. Keep DTOs/schemas/types explicit at boundaries.

## 2. Comments (Human-Readable, Zero Junk)
- **Write *why*, not *what*:** Explain non-obvious business rules, trade-offs, edge cases, external API quirks, or security invariants.
- **Banned:** Line-by-line narration (`// increment counter`), decorative banner blocks, giant generated docstring walls that repeat parameter names, and leftover `TODO` prose without context.
- **Name well first:** Clear names reduce the need for comments.

## 3. Discipline
- Match the repository's existing conventions unless a decision in `YoncraftGuide.md` explicitly replaces them.
- Keep edits surgical — zero unrequested refactors, dead code removals, or speculative abstractions outside the current task.
- Never swallow errors silently. Fail loudly with clear, safe error messages.
- Delegate framework idioms (e.g., Actions/Services in Laravel, hooks/RSC in Next.js) to the active stack skill.
