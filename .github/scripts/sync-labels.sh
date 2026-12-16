#!/usr/bin/env bash
# Create or update every label listed in .github/labels.txt (name|color|description), then delete
# every label listed in .github/labels.retired.txt that still exists. The retired list is what keeps
# a repository from carrying two labels for one fact after the package moves the fact elsewhere.
# Needs GH_TOKEN with issues: write and GH_REPO (or a git checkout).
set -euo pipefail

file="${1:-.github/labels.txt}"
retired="${2:-.github/labels.retired.txt}"

[ -f "$file" ] || { printf '%s: no such file\n' "$file" >&2; exit 1; }

while IFS='|' read -r name color description; do
  case "$name" in ''|'#'*) continue ;; esac
  gh label create "$name" --color "$color" --description "$description" --force
done < "$file"

[ -f "$retired" ] || exit 0

while IFS= read -r name; do
  case "$name" in ''|'#'*) continue ;; esac
  if output="$(gh label delete "$name" --yes 2>&1)"; then
    continue
  fi
  case "$output" in
    *"not found"*|*"Not Found"*|*"HTTP 404"*) continue ;;
    *) printf '%s\n' "$output" >&2; exit 1 ;;
  esac
done < "$retired"
