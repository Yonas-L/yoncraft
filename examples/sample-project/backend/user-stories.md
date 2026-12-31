# User Stories — Sample Project

## Status Legend
`todo` | `in-progress` | `done` | `changed`

## Stories
| ID | Actor | Story | Acceptance Criteria | Test / Scenario Check | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `US-01` | Staff | As a staff member, I must reset my temporary password on first login, so accounts stay secure. | 1. Block app routes until changed<br/>2. Reject weak/reused password | Pest feature + forbidden access test | `done` |
| `US-02` | Owner | As an owner, I want to add and edit products with SKU and unit price, so inventory stays accurate. | 1. SKU unique per shop<br/>2. Price stored as integer minor units | Pest CRUD + cross-shop IDOR test | `done` |
| `US-03` | Cashier | As a cashier, I want to record a sale and decrement stock atomically, so stock never goes negative. | 1. Wrapped in DB transaction + row lock<br/>2. Reject insufficient stock | Concurrency + idempotency scenario | `in-progress` |
| `US-04` | Owner | As an owner, I want to process a customer return, so ledger and stock stay reconciled. | 1. Never hard-delete original sale<br/>2. Append reversal ledger entry | Multi-step return scenario | `todo` |
