# Stage 01 — Why We Are Here (Discovery & Market Reality)

**Goal:** Enter question mode. Understand the real problem, market, constraints, and existing alternatives BEFORE discussing code or frameworks.

## Actions
1. **Ask concise discovery questions (one clean batch — don't drip 15 messages):**
   - **Project type:** New (scratch) or existing? (If existing, confirm the Stage 00 summary is accurate.)
   - **Problem:** What exact problem are we solving, and what does "success" look like?
   - **Target users & segmentation:** Who uses it? (roles, B2B/B2C, technical level)
   - **Geography & market:** Local or international? If local, **which country/region** (e.g., Ethiopia, USA, EU) — so compliance, payments, SMS/email, language, connectivity, and hosting latency are factored in from day one.
   - **Scope:** MVP only or full production v1?
   - **Delivery timeline:** Target launch date or time budget.
   - **Hard constraints:** Any existing systems, data, regulations, or non-negotiables?
2. **Wait for the user's answers.** Do not assume answers to skip ahead.
   - If `grill-me` is installed, use it only when the user wants a deeper interview or an important choice remains unclear; otherwise keep this stage's question batch.
3. **Research market reality & competitors:**
   - Use built-in web search (or `agent-browser` if installed) to find how other companies/projects solve the same problem.
   - Optional: delegate deep multi-query research to a read-only subagent returning a crisp summary table.
   - Capture: direct competitors, similar solutions, pricing/business models, common user complaints, and gaps worth exploiting.
4. **Create Dual Artifacts:**
   - **`.md` (agent source of truth):** Create `YoncraftGuide.md` from `templates/YoncraftGuide.template.md` and populate **Stage 01** minimally and crisply.
   - **`.pdf` (human source of truth):** Render a clean Discovery Summary PDF via `node scripts/export-pdf.mjs YoncraftGuide.md docs/Discovery.pdf --stage "Stage 01"` (uses `templates/pdf-template.html`; zero emojis, zero border-on-border clutter, zero AI filler).
5. **Pause and hand off:** Ask the user to reply (in chat or PDF/text) with corrections, missing context, or answers before moving to Stage 02.

## Exit Gate
- Discovery answers recorded.
- Competitor / alternative analysis completed with sources.
- Initial `YoncraftGuide.md` + Discovery PDF delivered.
- User confirmed/answered -> proceed to `stages/02-feasibility.md`.
