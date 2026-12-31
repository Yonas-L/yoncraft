# performance.md — Scalability Thresholds, Caching & Product Flags

Use during Stage 02 (Feasibility), Stage 03 (Architecture), and whenever writing queries/endpoints.

## 1. Explicit Product-Level Decisions (Answer Early)
Record these in `YoncraftGuide.md` — do not guess silently:
- **Admin panel required?** (`yes | no | phase-2`) — if yes, plan roles, audit log, and moderation early.
- **SEO required?** (`yes | no`) — if yes, plan SSR/SSG, metadata, sitemaps, structured data, clean URLs, Core Web Vitals early.
- **Expected scale:** Total users, daily active users, and **peak concurrent users**.

## 2. Threshold-Driven Scaling (No Premature Overkill)
Avoid adding distributed complexity on day one — but design clean seams so scaling is easy when traffic hits the threshold:

| Peak Concurrent Users / Load | Recommended Baseline |
| :--- | :--- |
| Small / MVP (`< 50` concurrent) | Single app + managed/VPS DB, proper indexes, HTTP/browser caching, simple cron/jobs. **Skip Redis/K8s unless needed for queues/sessions.** |
| Growing (`50–500` concurrent) | Stateless app tier, connection pooling, **Redis** for cache/sessions/rate limits/queues, background workers for slow tasks, object storage + CDN. |
| High (`500+` concurrent or heavy reads/writes) | Horizontal app replicas, DB read replicas, aggressive caching + invalidation strategy, async queues, observability/APM, load-tested hot paths. |

## 3. Hard Database & Runtime Rules (Always On)
- **No N+1 queries:** Always eager-load relationships or batch queries. Verify query counts on list/detail endpoints.
- **Index what you filter/sort/join:** Foreign keys, lookup columns, unique constraints, and common composite filters.
- **Always paginate lists:** Never return unbounded `SELECT *` tables to API clients.
- **Offload slow work:** Emails, PDFs, imports, webhooks, image processing -> background queue (never block HTTP requests).
- **Caching rule:** Cache only with an explicit TTL + invalidation plan. Never cache sensitive per-user data under shared keys.
- **Redis decision:** Document `yes` (state why: cache/queues/rate-limit/locks) or `no` (state why: low traffic / DB handles it) inside `YoncraftGuide.md`.
