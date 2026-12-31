# security.md — Application, Framework & Infrastructure Security

Mandatory baseline before shipping any endpoint, auth flow, or deployment pipeline.
Always layer the active framework's official security guide on top (e.g., Laravel/Django/OWASP). Optional: run `security-audit` (`cloudflare/security-audit-skill`) in Stage 05 if installed.

## 1. Input, Injection & Browser Protections
- **SQL Injection:** Parameterized queries / ORM bindings ONLY. Zero raw string-concatenated SQL. Allowlist dynamic `ORDER BY` / filter columns.
- **XSS:** Context-aware output escaping by default. Never render raw unsanitized HTML (`dangerouslySetInnerHTML`, `{!! !!}`, `v-html`).
- **CSRF:** Enabled for cookie-based auth (`SameSite=Lax/Strict`, CSRF tokens). Prefer standard framework middleware.
- **SSRF / Path Traversal:** Never fetch arbitrary user-supplied URLs or build filesystem paths directly from raw user input.

## 2. Auth, Authorization & Sessions
- **Authentication:** Modern password hashing (Argon2id / bcrypt), short-lived tokens/sessions, secure/HttpOnly cookies, optional MFA for privileged roles.
- **Authorization (Every Endpoint):** Check *both* role AND resource ownership (prevent IDOR). Deny by default.
- **Sensitive actions:** Re-authenticate or confirm for destructive/financial/permission changes.

## 3. Abuse, Rate Limiting & DDoS Protection
- **Rate limiting:** Strict limits on login, OTP/reset, signup, search, and expensive/AI/PDF endpoints.
- **DDoS / Edge protection:** Reverse proxy / CDN (e.g., Cloudflare) in front of production; request body size limits; sensible HTTP timeouts; drop malformed bursts early.
- **Idempotency:** Use idempotency keys / DB transactions + row locks for payments, stock, or financial mutations.

## 4. Infrastructure, Secrets & Headers
- **Secrets:** Never commit `.env`, API keys, keystores, or credentials to Git. Never print real secrets in generated PDFs or training manuals.
- **Transport & Headers:** HTTPS/TLS everywhere, HSTS, strict CORS allowlist (never `*` with credentials), CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options` / `frame-ancestors`.
- **Dependencies & CI:** Lockfiles committed, automated dependency audit in CI, least-privilege DB & deploy credentials, verified backups & restore test.
- **Logging:** Log security events (failed logins, role changes, rate-limit hits) without logging passwords, tokens, or full PII.
