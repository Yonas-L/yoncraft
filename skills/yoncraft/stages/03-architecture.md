# Stage 02 — Feasibility & Reality Check

**Goal:** Stress-test assumptions, surface gaps and unnecessary overhead, and visualize the system with **real block diagrams** (never ASCII arrows).

## Actions
1. **Ask feasibility follow-up questions (one concise batch):**
   - **Planned architecture:** Any architecture/stack already in mind?
   - **Budget & hosting:** Monthly infra budget, hosting preference (VPS, cloud, serverless, local/on-prem), and dev environment budget.
   - **Team & communication:** Solo or team? How will devs/stakeholders communicate and track work?
   - **Git & repo setup:** GitHub already set up? Personal or Organization? Private or open-source?
   - **Expansion path:** Likely future expansion (web -> mobile app, desktop, public API, multi-tenant)?
   - **Product flags:** Admin panel required? SEO required? Expected users & concurrent peak?
2. **Wait for user answers.**
3. **Re-read `YoncraftGuide.md` and audit critically:**
   - Verdict: **Feasible / Feasible with Adjustments / High Risk** (with blunt, specific reasons).
   - **Gaps:** Missing compliance, payment, auth, backup, monitoring, or operational pieces.
   - **Unnecessary overhead / over-complication:** Call out anything overkill for the actual problem, timeline, and budget (e.g., microservices for a 2-person MVP, Kubernetes when one VPS + Docker works, Redis before read volume justifies it).
   - Load `rules/performance.md` briefly to sanity-check scale thresholds.
4. **Generate real diagrams (Mermaid -> SVG in PDF):**
   - System context / high-level flow diagram (`flowchart LR` or `TD`).
   - Core user journey / data flow diagram.
   - **Banned:** ASCII diagrams (`->`, `--`, `__`, box-drawing art) in final docs or PDFs.
5. **Update `YoncraftGuide.md`** with the Feasibility Report, Gap/Overhead Audit, and Mermaid diagrams. Export an updated `.pdf` if helpful for user review.

## Exit Gate
- All feasibility questions answered and analyzed.
- Gaps and over-engineering explicitly called out.
- Real Mermaid block diagrams added to `YoncraftGuide.md`.
- User reviewed -> proceed to `stages/03-architecture.md`.
