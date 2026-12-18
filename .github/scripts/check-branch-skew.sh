#!/usr/bin/env bash
# check-branch-skew.sh
#
# Fails a push when origin/main changed a file this branch also changes, as the `hk` pre-push hook runs it. The
# hook tests the branch alone; CI tests the pull request merged with main. When main moved under a file the branch
# edits, both can be green and the merged result red, and the failure only arrives after the push. Merging main
# first puts the hook's checks on the tree CI will test.
#
# Silent (exit 0) when there is nothing to compare: on main or master, on a detached HEAD, when origin cannot be
# fetched (offline, or no origin remote), when origin/main is already an ancestor of HEAD, when the two share no
# history, or when main and the branch touched no file in common. A rename counts under both of its paths.
#
# Inputs (environment):
#   BRANCH  the branch to check; the current branch when unset, which is what a test sets
#
# Usage: check-branch-skew.sh
# Exit:  0 nothing to merge first; 1 main changed a file the branch also changes.
set -euo pipefail

say() { echo "check-branch-skew: $1"; }

if [[ -n "${BRANCH:-}" ]]; then
  branch="$BRANCH"
else
  branch="$(git rev-parse --abbrev-ref HEAD 2>/dev/null)" || {
    say "git could not name the current branch; skipping."
    exit 0
  }
fi

case "$branch" in
main | master)
  say "$branch is the base branch; nothing to compare."
  exit 0
  ;;
HEAD)
  say "detached HEAD; nothing to compare."
  exit 0
  ;;
esac

if ! git fetch --quiet origin main 2>/dev/null; then
  say "could not fetch origin main (offline, or no origin remote); skipping."
  exit 0
fi

upstream="refs/remotes/origin/main"
git rev-parse --verify --quiet "$upstream" >/dev/null || {
  say "origin/main does not exist; skipping."
  exit 0
}

if git merge-base --is-ancestor "$upstream" HEAD; then
  say "$branch already contains origin/main."
  exit 0
fi

base="$(git merge-base "$upstream" HEAD)" || {
  say "$branch shares no history with origin/main; skipping."
  exit 0
}

overlap="$(comm -12 \
  <(git diff --name-only --no-renames "$base" "$upstream" | sort -u) \
  <(git diff --name-only --no-renames "$base" HEAD | sort -u))"

if [[ -z "$overlap" ]]; then
  say "origin/main moved, but touched no file $branch changes."
  exit 0
fi

{
  echo "check-branch-skew: origin/main changed files that $branch also changes:"
  echo
  while IFS= read -r file; do
    echo "  $file"
  done <<<"$overlap"
  cat <<'MESSAGE'

The hook's checks ran on a tree CI will never test: CI tests this branch merged with main. Merge main, resolve,
run the checks again, then push:

  git merge origin/main
MESSAGE
} >&2
exit 1
