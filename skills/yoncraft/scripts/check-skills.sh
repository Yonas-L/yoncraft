#!/usr/bin/env bash
set -euo pipefail

# Read-only helper: reports installed skills & PDF/browser tools across common agent dirs.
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
    ".claude/skills/$name"; do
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
echo "Core / Optional Skills:"
for s in yoncraft yoncraft-voice caveman impeccable ui-ux-pro-max frontend-design agent-browser manual-creation laravel-pdf web-design-guidelines vercel-react-best-practices; do
  check_skill "$s"
done

echo ""
echo "Local PDF / Diagram Tools:"
if [[ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]] || command -v google-chrome >/dev/null 2>&1 || command -v chromium >/dev/null 2>&1; then
  echo "  [found]   headless Chrome / Chromium (for HTML -> A4 PDF)"
else
  echo "  [missing] Chrome / Chromium (install or use Playwright for PDF export)"
fi

if command -v mmdc >/dev/null 2>&1; then
  echo "  [found]   mmdc (mermaid-cli for SVG diagrams)"
else
  echo "  [missing] mmdc (optional: render Mermaid to SVG via Playwright/CDN or install @mermaid-js/mermaid-cli)"
fi

echo ""
echo "Reminder: Never auto-install skills from search results. Approve exact repos + pinned commits first."
