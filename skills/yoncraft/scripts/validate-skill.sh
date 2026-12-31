#!/usr/bin/env bash
set -euo pipefail

# Lightweight validation for the yoncraft repository.
# Checks YAML frontmatter on SKILL.md files, required stage/rule files, and line budgets.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
FAIL=0

check_file() {
  local rel="$1"
  if [[ ! -f "$ROOT/$rel" ]]; then
    echo "[FAIL] Missing file: $rel"
    FAIL=1
  fi
}

for f in \
  "README.md" \
  "LICENSE" \
  "install.sh" \
  "adapters/AGENTS.md" \
  "adapters/CLAUDE.md" \
  "adapters/GEMINI.md" \
  "skills/yoncraft/SKILL.md" \
  "skills/yoncraft/skills.yaml" \
  "skills/yoncraft-voice/SKILL.md" \
  "skills/yoncraft/stages/00-bootstrap.md" \
  "skills/yoncraft/stages/01-why-we-are-here.md" \
  "skills/yoncraft/stages/02-feasibility.md" \
  "skills/yoncraft/stages/03-architecture.md" \
  "skills/yoncraft/stages/04-final-blueprint.md" \
  "skills/yoncraft/stages/05-scaffold-and-run.md" \
  "skills/yoncraft/rules/yoclinup.md" \
  "skills/yoncraft/rules/engineering.md" \
  "skills/yoncraft/rules/backend-and-qa.md" \
  "skills/yoncraft/rules/performance.md" \
  "skills/yoncraft/rules/security.md" \
  "skills/yoncraft/templates/YoncraftGuide.template.md" \
  "skills/yoncraft/templates/progress.template.md" \
  "skills/yoncraft/templates/user-stories.template.md" \
  "skills/yoncraft/templates/domain-skill.template.md" \
  "skills/yoncraft/templates/pdf-template.html" \
  "skills/yoncraft/benchmarks/README.md"; do
  check_file "$f"
done

# Ensure core SKILL.md stays lean for token hygiene (<= 150 lines)
CORE_LINES=$(wc -l < "$ROOT/skills/yoncraft/SKILL.md")
if [[ "$CORE_LINES" -gt 150 ]]; then
  echo "[WARN] skills/yoncraft/SKILL.md is $CORE_LINES lines (target <= 150 for token efficiency)"
else
  echo "[OK]   skills/yoncraft/SKILL.md: $CORE_LINES lines"
fi

# Ensure SKILL.md files start with YAML frontmatter
for sk in "skills/yoncraft/SKILL.md" "skills/yoncraft-voice/SKILL.md"; do
  FIRST=$(head -n 1 "$ROOT/$sk")
  if [[ "$FIRST" != "---" ]]; then
    echo "[FAIL] $sk missing YAML frontmatter"
    FAIL=1
  else
    echo "[OK]   $sk frontmatter present"
  fi
done

if [[ "$FAIL" -ne 0 ]]; then
  echo "Validation failed." >&2
  exit 1
fi

echo "Validation passed."
