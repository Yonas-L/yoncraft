# Contributing to yoncraft

Thanks for helping keep AI software engineering disciplined, low-token, and slop-free.

## Rules for Every PR
1. **Stay lean:** `skills/yoncraft/SKILL.md` must remain `<= 150` lines. Move deep guidance into `stages/`, `rules/`, or `templates/` so agents load it only when needed.
2. **Supply-chain safety:** If adding an external skill to `skills/yoncraft/skills.yaml`:
   - Link the **exact official/verified source repository** (never registry search results).
   - Note whether it is **optional**, **host-specific**, or **stack-specific**.
   - Provide a **graceful fallback** so `yoncraft` works without it.
   - Pin a reviewed full commit SHA before recommending any install.
3. **Zero AI slop:** No filler intros, no emoji UI decorations, no ASCII diagrams in docs (use Mermaid).
4. **Run validation before opening a PR:**
   ```bash
   ./skills/yoncraft/scripts/validate-skill.sh
   npm run smoke:install
   ```

## Great First Contributions
- New **stack skill** entries in `skills/yoncraft/skills.yaml` (e.g., Django/FastAPI, Go, Rust, Flutter, Rails).
- Original or permission-cleared **`do/` vs `dont/`** examples for `skills/yoncraft/benchmarks/` (record third-party asset provenance in that folder).
- Additional worked examples in `examples/`.

## Community
- Follow our [Code of Conduct](./CODE_OF_CONDUCT.md).
- Report security issues privately — see [SECURITY.md](./SECURITY.md).
- Release history lives in [CHANGELOG.md](./CHANGELOG.md).
