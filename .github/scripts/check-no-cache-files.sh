#!/usr/bin/env bash
#
# check-no-cache-files.sh
#
# Fails when a cache or dependency folder is about to be committed, or is already
# tracked. These folders are written by a tool (a build, a package manager, a
# test runner, the scaffold's own package cache), not by a person, and once
# committed they stay in the history for good. .gitignore stops the usual
# accident, but not `git add -f`, a commit from the web editor or a bot.
#
# Matches whole folder names, at any depth: `dist/` and `packages/a/dist/` are
# caught, a file called `dist.md` or a folder called `my.cache` is not. A name
# with a slash (`.pkl-gen/cache`) matches only those folders in that order. A
# path that no longer exists on disk (a deletion being committed) is not checked,
# so removing a cache folder is always allowed.
#
# The folder list follows options.ecosystem in the scaffold config (a Preset changes it
# with Presets.amendContext, key cacheDirs). Rendered by pantheon-scaffold; the
# runner reads the cache_dirs line below to warn before a render, so keep it on
# one line.
#
# Usage:
#   check-no-cache-files.sh [--root DIR] <path>...   the staged files (the hk pre-commit step)
#   check-no-cache-files.sh [--root DIR] --tracked   every file git tracks (CI)
#
# Exit: 0 clean, 1 a cache folder was found, 2 usage error.

set -uo pipefail

cache_dirs="node_modules coverage .cache .pkl-gen/cache .rumdl_cache"

root=""
tracked=0
paths=()

while [ "$#" -gt 0 ]; do
  case "$1" in
    --root)
      [ "$#" -ge 2 ] || {
        echo "check-no-cache-files.sh: --root needs a directory" >&2
        exit 2
      }
      root="$2"
      shift 2
      ;;
    --tracked)
      tracked=1
      shift
      ;;
    *)
      paths+=("$1")
      shift
      ;;
  esac
done

if [ -z "$root" ]; then
  root="$(git rev-parse --show-toplevel 2> /dev/null || pwd)"
fi

if [ "$tracked" -eq 1 ]; then
  if ! listing="$(git -C "$root" ls-files -z | tr '\0' '\n')"; then
    echo "check-no-cache-files.sh: git ls-files failed in $root" >&2
    exit 2
  fi
  while IFS= read -r p; do
    paths+=("$p")
  done <<< "$listing"
fi

found=()
count=0
for p in ${paths[@]+"${paths[@]}"}; do
  [ -n "$p" ] || continue
  # A deletion being committed has nothing on disk to check.
  if [ "$tracked" -eq 0 ] && [ ! -e "$root/$p" ]; then
    continue
  fi
  # Walk the folders above the file, and compare the end of each prefix with every cache folder.
  dir="$(dirname "$p")"
  [ "$dir" != "." ] || continue
  prefix=""
  rest="$dir/"
  while [ -n "$rest" ]; do
    part="${rest%%/*}"
    rest="${rest#*/}"
    prefix="${prefix:+$prefix/}$part"
    for c in $cache_dirs; do
      case "/$prefix" in
        */"$c")
          found+=("$prefix")
          count=$((count + 1))
          break 2
          ;;
      esac
    done
  done
done

if [ "$count" -eq 0 ]; then
  exit 0
fi

echo "Cache or dependency folders must not be committed:"
printf '%s\n' "${found[@]}" | sort -u | sed 's/^/  /'
echo
echo "A tool writes them, so they belong in .gitignore, not in the history. For each folder above:"
echo "  git rm -r --cached <folder>"
echo "  echo '<folder>/' >> .gitignore"
echo
echo "If a folder on this list is meant to be committed, leave the check out with"
echo "options { without { \"no-cache-files\" } } in the scaffold config, or replace the list with a Preset."
exit 1
