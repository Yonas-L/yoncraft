# backend-and-qa.md — Dynamic User Stories, Services & Real Testing

Applies to backend development, API contracts, and QA verification.

## 1. User Stories First (Living & Dynamic)
- Before coding backend features, create/update `backend/user-stories.md` using `templates/user-stories.template.md`.
- Each story must have: ID (`US-01`), actor, goal, concrete acceptance criteria, edge/error cases, and status (`todo | in-progress | done | changed`).
- **Dynamic rule:** Requirements evolve. Add, split, or update stories anytime during the SDLC — reflect changes in both `user-stories.md` and `backend/progress.md` (and `YoncraftGuide.md` if scope/architecture changed).

## 2. Service & Test Gate
- When generating or changing backend services/endpoints:
  - Follow the active stack skill's testing conventions (e.g., Pest for Laravel, Vitest/Jest/Pytest for others).
  - **Confirm / list the test cases** covering: happy path, validation failures, authorization/role boundaries, edge cases, concurrency/idempotency (when financial or stateful), and error handling.
  - Write and **actually execute** those tests — never deliver untested services as "done."
- If a test fails, fix the root cause (never weaken assertions or comment out failing tests).

## 3. Human-Like Scenario Testing
Unit tests are not enough for critical flows. Write and run realistic end-to-end **user scenarios** behaving like a real human:
- Multi-step workflows (e.g., sign up -> verify -> create -> edit -> reject/retry -> delete/undo).
- Role switching & forbidden access attempts (user A cannot read/modify user B's resource).
- Bad/empty/huge inputs, duplicate submits (double click), expired tokens/sessions.
- Record executed scenarios and exact pass/fail results in `progress.md`.

## 4. API Discipline
- Validate all inputs strictly at the boundary.
- Consistent response shape and HTTP status codes.
- Document endpoints/contracts before frontend integration starts.
- Handle pagination, filtering, and sorting safely (allowlisted fields only).
