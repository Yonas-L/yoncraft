#!/usr/bin/env bash
set -euo pipefail

# Cross-agent installer for yoncraft and yoncraft-voice.
# Usage: ./install.sh --target [antigravity|claude|codex|gemini|all] [--mode symlink|copy] [--no-voice]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET=""
MODE="symlink"
INCLUDE_VOICE=1

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target) TARGET="${2:-}"; shift 2 ;;
    --mode) MODE="${2:-}"; shift 2 ;;
    --no-voice) INCLUDE_VOICE=0; shift ;;
    -h|--help)
      echo "Usage: ./install.sh --target <antigravity|claude|codex|gemini|all> [--mode symlink|copy] [--no-voice]"
      exit 0
      ;;
    *) echo "Unknown flag: $1" >&2; exit 1 ;;
  esac
done

if [[ -z "$TARGET" ]]; then
  echo "Error: --target is required (antigravity|claude|codex|gemini|all)." >&2
  exit 1
fi

if [[ "$MODE" != "symlink" && "$MODE" != "copy" ]]; then
  echo "Error: --mode must be symlink or copy." >&2
  exit 1
fi

install_skill() {
  local skill_name="$1"
  local dest_root="$2"
  local src="$SCRIPT_DIR/skills/$skill_name"
  local dest="$dest_root/$skill_name"

  mkdir -p "$dest_root"

  if [[ -L "$dest" || -d "$dest" ]]; then
    echo "  [skip] $dest already exists (remove it first to reinstall)"
    return
  fi

  if [[ "$MODE" == "symlink" ]]; then
    ln -s "$src" "$dest"
    echo "  [link] $dest -> $src"
  else
    cp -R "$src" "$dest"
    echo "  [copy] $dest"
  fi
}

apply_target() {
  local name="$1"
  local root="$2"
  echo "Installing for $name ($root):"
  install_skill "yoncraft" "$root"
  if [[ "$INCLUDE_VOICE" -eq 1 ]]; then
    install_skill "yoncraft-voice" "$root"
  fi
}

case "$TARGET" in
  antigravity)
    apply_target "Antigravity" "$HOME/.agents/skills"
    if [[ -d "$HOME/.gemini/config/skills" ]]; then
      apply_target "Antigravity Config" "$HOME/.gemini/config/skills"
    fi
    ;;
  claude)      apply_target "Claude Code" "$HOME/.claude/skills" ;;
  codex)       apply_target "Codex" "$HOME/.codex/skills" ;;
  gemini)      apply_target "Gemini CLI" "$HOME/.gemini/skills" ;;
  all)
    apply_target "Antigravity" "$HOME/.agents/skills"
    if [[ -d "$HOME/.gemini/config/skills" ]]; then
      apply_target "Antigravity Config" "$HOME/.gemini/config/skills"
    fi
    apply_target "Claude Code" "$HOME/.claude/skills"
    apply_target "Codex" "$HOME/.codex/skills"
    apply_target "Gemini CLI" "$HOME/.gemini/skills"
    ;;
  *)
    echo "Error: unknown target '$TARGET'." >&2
    exit 1
    ;;
esac

echo "Done."
echo "To persist yoncraft-voice on every new chat, add the matching pointer from adapters/ into your global/project AGENTS.md, CLAUDE.md, or GEMINI.md."
