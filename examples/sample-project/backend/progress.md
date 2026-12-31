# Backend — progress.md

- **Domain:** `backend`
- **Active Stack Skill:** `laravel-boost`, `laravel-best-practices`, `testing-best-practices`
- **Last Verified:** `2026-12-31 — php artisan test (14 passed)`

## Checklist
- [x] Auth + mandatory first-login password change (`US-01`)
- [x] Products CRUD + SKU uniqueness validation (`US-02`)
- [ ] Record cash/credit sale with atomic stock decrement (`US-03`)
- [ ] Customer return + ledger reversal (`US-04`)

## Blockers / Open Decisions
- Confirm whether partial credit payments allow backdating receipts.

## Recent Evidence Log
- `2026-12-31` — `US-02`: verified via `php artisan test --filter=ProductTest` -> `14 passed`.
