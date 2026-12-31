#!/usr/bin/env bash
set -euo pipefail

# Read-only helper: reports installed skills & PDF/diagram tools across global and project dirs.
# Never installs anything automatically (supply-chain policy in skills.yaml).

echo "=== yoncraft Skill & Tool Check (Read-Only) ==="

check_skill() {
  local name="$1"
  local found=""
  for dir in \
    "$HOME/.agents/skills/$name" \
    "$HOME/.claude/skills/$name" \
    "$HOME/.codex/skills/$name" \
    "$HOME/.gemini/skills/$name" \
    "$HOME/.gemini/config/skills/$name" \
    ".agents/skills/$name" \
    ".claude/skills/$name" \
    "backend/.agents/skills/$name" \
    "frontend/.agents/skills/$name"; do
    if [[ -d "$dir" || -L "$dir" ]]; then
      found="$dir"
      break
    fi
  done
  if [[ -n "$found" ]]; then
    echo "  [found]   $name ($found)"
  else
    echo "  [missing] $name"
  fi
}

echo ""
echo "Orchestrator & Optional Token Helpers:"
for s in yoncraft yoncraft-voice caveman agy-fast; do
  if [[ "$s" == "agy-fast" && -d "$HOME/.gemini/config/plugins/agy-fast" ]]; then
    echo "  [found]   agy-fast ($HOME/.gemini/config/plugins/agy-fast — Antigravity-only)"
  else
    check_skill "$s"
  fi
done

echo ""
echo "Discovery, UI/UX & QA Skills:"
for s in grill-me grill-with-docs infer-conventions find-skills impeccable awwwards design-taste-frontend ui-ux-pro-max frontend-design shadcn tailwindcss-development jury agent-browser web-design-guidelines manual-creation; do
  check_skill "$s"
done

echo ""
echo "Stack Skills (Detected If Present):"
for s in laravel-boost laravel-best-practices testing-best-practices laravel-audit laravel-pdf socialite-development vercel-react-best-practices; do
  check_skill "$s"
done

echo ""
echo "Local PDF / Diagram Tools:"
if command -v node >/dev/null 2>&1; then
  echo "  [found]   node ($(node -v)) — runs scripts/export-pdf.mjs"
else
  echo "  [missing] node (needed for scripts/export-pdf.mjs)"
fi

if [[ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]] || command -v google-chrome >/dev/null 2>&1 || command -v chromium >/dev/null 2>&1; then
  echo "  [found]   headless Chrome / Chromium (for HTML -> A4 PDF)"
else
  echo "  [missing] Chrome / Chromium (install or use Playwright for PDF export)"
fi

if command -v mmdc >/dev/null 2>&1; then
  echo "  [found]   mmdc (mermaid-cli for SVG diagrams)"
else
  echo "  [missing] mmdc (optional: install @mermaid-js/mermaid-cli for offline Mermaid -> SVG)"
fi

echo ""
echo "Reminder: Never auto-install skills from search results. Approve exact repos + pinned commits first."
