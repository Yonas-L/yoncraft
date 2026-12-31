---
name: <project>-<domain>
description: >-
  Domain-scoped guidance for <domain> in <project>. Load alongside YoncraftGuide.md
  and <domain>/progress.md before editing files in this folder.
---

# <Domain> Rules

## Scope & Resume
- **Progress tracker:** `./progress.md`
- **Master blueprint:** `../YoncraftGuide.md`
- **Active stack skill(s):** `<e.g. laravel-boost / impeccable / none>`

## Hard Rules
- Follow locked decisions in `../YoncraftGuide.md`.
- Keep changes modular (SRP, reusable components/services, human-readable *why* comments).
- `<For frontend: ALWAYS enforce yoncraft rules/yoclinup.md + inspect benchmarks/README.md>`
- `<For backend: Update user-stories.md, list & run service test cases + human scenarios>`
- `<For database/API: No N+1, indexes on filters/FKs, validate inputs, auth + ownership checks>`

## Verification Before Ticking `progress.md`
1. `<narrowest relevant test / typecheck / build / browser check>`
2. Confirm no security or anti-slop regressions.
3. Update `./progress.md` with exact verification evidence.
