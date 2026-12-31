# yoclinup.md — Strict Frontend Anti-Slop Rules

**Mandatory before ANY frontend, UI, CSS, landing page, or dashboard work.**
The user must never have to ask to "remove AI slop" — these rules are always active.

## 1. Orchestrate Existing UI Skills First
Pick **ONE primary UI build skill** per screen from `skills.yaml` (never stack two builders at once):
- **Default craft & polish:** `impeccable` (or `ui-ux-pro-max` as alternate for palettes, fonts, and UX rules)
- **Anti-slop company/product/SaaS UI:** `design-taste-frontend`
- **Award-caliber landing/brand/portfolio showcase:** `awwwards`
- **Component library / Tailwind:** `shadcn`, `tailwindcss-development`
- **Post-build visual QA / slop review (optional):** `unslop`, `jury`, `agent-browser`, `web-design-guidelines`
- **Precedence:** Even when delegating visual craft to another skill, **every hard ban below still wins**. (When using `awwwards`, keep motion purposeful and restrained — no gratuitous pulsing badges or heavy gimmicks on utility apps.)

## 2. Visual Benchmark Reference (Token-Safe!)
- Before designing the first screen of a feature, read `benchmarks/README.md` and visually inspect sample images from `benchmarks/do/` (good) and `benchmarks/dont/` (AI slop) — **inspect the pixels directly, regardless of filename**.
- **Token hygiene rule:** Never load all benchmark images into the main session. Open at most **1–2 images per folder** directly in a fresh/small session; in long sessions or full-library reviews, delegate screenshot inspection to a read-only subagent returning **text-only** pass/fail notes.

## 3. Hard Anti-Slop Bans (Zero Exceptions)
- **Color cap:** Max **2–3 colors + their neutral/tint variants** (e.g., 1 neutral scale + 1 primary + 1 optional accent). No rainbow gradients, no neon purple/cyan default SaaS palettes.
- **No card-on-card:** Never nest a bordered/shadowed card inside another bordered/shadowed card. Use spacing, subtle background tint shifts, or hairline dividers instead.
- **No border-on-border:** Avoid double borders, boxed tables inside boxed cards inside boxed panels.
- **No fake "live" noise:** No gratuitous pulsing dots, "System Live" badges, blinking indicators, or looping attention-grabbing animations unless backed by real-time telemetry the user actually needs.
- **No junky over-explained text:** Cut marketing fluff, nested helper paragraphs under every label, filler subtitles, and robotic AI phrasing. Keep labels crisp and scannable.
- **No misaligned layouts:** Align elements to a clear grid/spacing rhythm. Equal edge padding, consistent vertical rhythm, clean baseline alignment.
- **No emojis as UI icons:** Use a single consistent icon library (e.g., Lucide) or clean text.

## 4. Required Design Discipline
- **Mobile-first responsive:** Design for small viewports first (`360px–390px`), then tablet (`768px`), then desktop (`1280px+`). No horizontal overflow, clipped drawers, or cramped tables on mobile.
- **Real visual hierarchy:** Clear size/weight/contrast contrast between heading, body, and metadata. One primary action per screen/section.
- **Real states:** Always handle empty, loading, error, and permission-denied states cleanly (no blank white screens or raw JSON dumps).
- **Accessibility basics:** Sufficient contrast, visible keyboard focus, semantic HTML, real `<button>`/`<a>` elements, proper form labels.
- **Motion restraint:** Quiet, purposeful micro-interactions only (respect `prefers-reduced-motion`).

## 5. Pre-Done Frontend Verification
Before marking any frontend item done in `frontend/progress.md`:
1. Confirm zero violations of Section 3 (color cap, card-on-card, border-on-border, fake pulses, junk text, alignment).
2. Verify responsive layout at mobile and desktop widths (via `agent-browser` / Playwright when available).
3. Verify keyboard focus, empty/error states, and zero console errors.
