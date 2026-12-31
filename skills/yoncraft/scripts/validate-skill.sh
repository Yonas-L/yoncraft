#!/usr/bin/env bash
set -euo pipefail

# Comprehensive validation for the yoncraft repository.
# Checks: required files, YAML frontmatter, lean SKILL.md line budget, bash/node syntax,
# internal markdown file references, README links, and skills.yaml parse (if PyYAML exists).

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
  "package.json" \
  "bin/yoncraft.mjs" \
  "CONTRIBUTING.md" \
  "CODE_OF_CONDUCT.md" \
  "SECURITY.md" \
  "CHANGELOG.md" \
  "LICENSE" \
  "install.sh" \
  ".github/workflows/validate.yml" \
  ".github/PULL_REQUEST_TEMPLATE.md" \
  ".github/ISSUE_TEMPLATE/bug_report.yml" \
  ".github/ISSUE_TEMPLATE/stack_skill.yml" \
  ".github/ISSUE_TEMPLATE/config.yml" \
  "adapters/AGENTS.md" \
  "adapters/CLAUDE.md" \
  "adapters/GEMINI.md" \
  "examples/sample-project/YoncraftGuide.md" \
  "examples/sample-project/backend/progress.md" \
  "examples/sample-project/backend/user-stories.md" \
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
  "skills/yoncraft/benchmarks/README.md" \
  "skills/yoncraft/scripts/check-skills.sh" \
  "skills/yoncraft/scripts/gate-check.mjs" \
  "skills/yoncraft/scripts/smoke-install.mjs" \
  "skills/yoncraft/scripts/export-pdf.mjs" \
  "skills/yoncraft/scripts/validate-skill.sh"; do
  check_file "$f"
done

# Shell syntax checks
for shfile in \
  "install.sh" \
  "skills/yoncraft/scripts/check-skills.sh" \
  "skills/yoncraft/scripts/validate-skill.sh"; do
  if ! bash -n "$ROOT/$shfile"; then
    echo "[FAIL] bash syntax error in $shfile"
    FAIL=1
  fi
done
echo "[OK]   bash syntax checks passed"

# Node syntax checks (if node is available)
if command -v node >/dev/null 2>&1; then
  for jsfile in \
    "bin/yoncraft.mjs" \
    "skills/yoncraft/scripts/gate-check.mjs" \
    "skills/yoncraft/scripts/smoke-install.mjs" \
    "skills/yoncraft/scripts/export-pdf.mjs"; do
    if node --check "$ROOT/$jsfile"; then
      echo "[OK]   $jsfile syntax check passed"
    else
      echo "[FAIL] node syntax error in $jsfile"
      FAIL=1
    fi
  done
fi

# Ensure core SKILL.md stays lean for token hygiene (<= 150 lines)
CORE_LINES=$(wc -l < "$ROOT/skills/yoncraft/SKILL.md" | tr -d ' ')
if [[ "$CORE_LINES" -gt 150 ]]; then
  echo "[WARN] skills/yoncraft/SKILL.md is $CORE_LINES lines (target <= 150 for token efficiency)"
else
  echo "[OK]   skills/yoncraft/SKILL.md: $CORE_LINES lines"
fi

# Frontmatter, internal links, README links, and optional YAML parse
python3 - "$ROOT" <<'PY' || FAIL=1
import re, sys, pathlib

root = pathlib.Path(sys.argv[1])
skill_root = root / "skills/yoncraft"
errors = []

for sk in ["skills/yoncraft/SKILL.md", "skills/yoncraft-voice/SKILL.md"]:
    t = (root / sk).read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n", t, re.S)
    if not m:
        errors.append(f"{sk}: missing YAML frontmatter")
        continue
    if not re.search(r"^name:\s*\S+", m.group(1), re.M):
        errors.append(f"{sk}: frontmatter missing name")
    if not re.search(r"^description:\s*", m.group(1), re.M):
        errors.append(f"{sk}: frontmatter missing description")

pat = re.compile(r"`((?:stages|rules|templates|benchmarks|scripts)/[A-Za-z0-9_./-]+)`")
for p in sorted(skill_root.rglob("*.md")):
    text = p.read_text(encoding="utf-8")
    for m in pat.finditer(text):
        ref = m.group(1)
        if not (skill_root / ref).exists():
            errors.append(f"Broken ref in {p.relative_to(root)}: {ref}")

for link in re.findall(r"\]\(\./([^)]+)\)", (root / "README.md").read_text(encoding="utf-8")):
    if not (root / link).exists():
        errors.append(f"Broken README link: ./{link}")

try:
    import yaml
    yaml.safe_load((skill_root / "skills.yaml").read_text(encoding="utf-8"))
    print("[OK]   skills.yaml parsed cleanly")
except ImportError:
    print("[NOTE] PyYAML not installed; skipping strict YAML parse")
except Exception as exc:
    errors.append(f"skills.yaml parse error: {exc}")

if errors:
    for e in errors:
        print(f"[FAIL] {e}")
    sys.exit(1)

print("[OK]   frontmatter and internal/README links valid")
PY

if [[ "$FAIL" -ne 0 ]]; then
  echo "Validation failed." >&2
  exit 1
fi

echo "Validation passed."
