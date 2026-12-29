#!/usr/bin/env bash
#
# label-conflicts.sh
#
# GitHub's pull request list does not show a merge conflict and its search cannot filter for one, so
# this adds the `conflict` label to every open pull request that cannot merge and removes it from one
# that can. The label shows in the list and `label:conflict` filters on it.
# Run by .github/workflows/pr-conflict-label.yml.
#
# Env: GH_TOKEN, GH_REPO (owner/name)
#      PR_NUMBER      optional: check this pull request only (the pull_request event); default: every open one
#      CONFLICT_LABEL optional: the label name (default: conflict)
#      RETRIES        optional: how often to ask again while GitHub has not computed mergeability (default: 6)
#      RETRY_SLEEP    optional: seconds between those asks (default: 5)

set -euo pipefail

: "${GH_REPO:?GH_REPO is required (owner/name)}"
label="${CONFLICT_LABEL:-conflict}"
retries="${RETRIES:-6}"
pause="${RETRY_SLEEP:-5}"

# Only pull requests whose branch is in this repository: a fork's pull request gets a read-only token.
# gh runs in a plain command substitution so set -e stops the script when the list fails.
if [ -n "${PR_NUMBER:-}" ]; then
  list="$PR_NUMBER"
else
  list="$(gh api "repos/$GH_REPO/pulls?state=open&per_page=100" --paginate \
    -q '.[] | select(.head.repo.full_name == .base.repo.full_name) | .number')"
fi
prs=()
while IFS= read -r n; do
  [ -n "$n" ] || continue
  prs+=("$n")
done < <(printf '%s\n' "$list")

if [ "${#prs[@]}" -eq 0 ]; then
  echo "No open pull requests to check."
  exit 0
fi

for n in "${prs[@]}"; do
  state=unknown
  has_label=false
  attempt=0
  while :; do
    # First line: `true`, `false` or `null` (not computed yet). The rest: the labels now on the pull request.
    info="$(gh api "repos/$GH_REPO/pulls/$n" -q '(.mergeable | tostring), (.labels[].name)')"
    first="${info%%$'\n'*}"
    case "$first" in
      true) state=clean ;;
      false) state=conflict ;;
      *) state=unknown ;;
    esac
    has_label=false
    while IFS= read -r name; do
      [ "$name" = "$label" ] && has_label=true
    done < <(printf '%s\n' "$info" | tail -n +2)
    [ "$state" = unknown ] || break
    attempt=$((attempt + 1))
    [ "$attempt" -lt "$retries" ] || break
    sleep "$pause"
  done

  case "$state" in
    conflict)
      if [ "$has_label" = true ]; then
        echo "PR #$n: conflicts, already labelled"
      else
        gh api -X POST "repos/$GH_REPO/issues/$n/labels" -f "labels[]=$label" >/dev/null
        echo "PR #$n: conflicts, labelled $label"
      fi
      ;;
    clean)
      if [ "$has_label" = true ]; then
        gh api -X DELETE "repos/$GH_REPO/issues/$n/labels/$label" >/dev/null
        echo "PR #$n: merges cleanly, removed $label"
      else
        echo "PR #$n: merges cleanly"
      fi
      ;;
    *)
      echo "PR #$n: mergeability not computed, label left as it is"
      ;;
  esac
done
