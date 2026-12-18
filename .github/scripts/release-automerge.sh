#!/usr/bin/env bash
#
# release-automerge.sh
#
# Squash-merges the open release-please PR under the pantheon-ai-bot App token, so
# the workflows on the merge to main fire (a merge by GITHUB_TOKEN would not).
# Ported from pantheon-org/tekhne. Run by .github/workflows/release-automerge.yml.
# Env: GH_TOKEN (App token), GH_REPO (owner/name), CHECKS_TOKEN (optional: a token that may read checks, actions and pull requests, used
#      for the main ci gate and `gh pr checks` instead of GH_TOKEN), CHECKS_WAIT_TRIES (default 20) and CHECKS_INTERVAL (seconds, default 15).
#
# A repository whose main has no required checks does not stop the merge of a release PR whose checks are pending or red, so this
# script gates it itself: it waits for the checks to be reported, watches them, and merges only when every one passed.
#
# It also refuses to merge while the latest `ci` push run for the latest `main` commit is not completed successfully (#523). A
# repository with no `ci` workflow (no `ci.yml`) gets a notice and skips this gate: its release merge is left to its own checks.
#
# A release PR changes only the files release-please writes, so the script also refuses to merge one that changes anything else: a
# mistake or a compromise would otherwise merge unreviewed under the App token (#348). The allowed set is read from the repository's
# own release-please-config.json, in the checkout of main the workflow makes, not from the pull request: the manifest, each package's
# changelog and extra files, and the version files of its release type. Only `simple` (version.txt, or its version-file) is built in;
# the workflow passes the files of any other type the repository uses in RELEASE_TYPE_FILES, a JSON object from a release type to the
# files it writes, relative to the package. A type that is neither fails the run rather than guess.
# Env: RELEASE_CONFIG (default release-please-config.json), RELEASE_MANIFEST (default .release-please-manifest.json), RELEASE_TYPE_FILES.
#
# A release PR whose branch is behind main is rebased and merged in the same run, not left to the next one: the schedule is weekly,
# so a deferred merge is a week away (#341). The checks of the rebased head are the ones the wait below watches.

set -euo pipefail

# The release-please head branch starts with release-please--branches--main and may
# carry a component suffix, so match by prefix instead of passing --head.
pr=$(gh pr list --repo "$GH_REPO" --state open \
  --json number,title,mergeStateStatus,isDraft,headRefName \
  --jq '[.[] | select(.headRefName | startswith("release-please--branches--main"))][0] // empty')

if [ -z "$pr" ]; then
  echo "No open release PR found." | tee -a "$GITHUB_STEP_SUMMARY"
  exit 0
fi

number=$(jq -r '.number' <<<"$pr")
state=$(jq -r '.mergeStateStatus' <<<"$pr")
draft=$(jq -r '.isDraft' <<<"$pr")
echo "Found release PR #$number (mergeStateStatus=$state, draft=$draft)"

if [ "$draft" = "true" ]; then
  echo "PR #$number is a draft; skipping." | tee -a "$GITHUB_STEP_SUMMARY"
  exit 0
fi

read_gh() { GH_TOKEN="${CHECKS_TOKEN:-$GH_TOKEN}" gh "$@"; }

# Refuse to merge while the latest `ci` push run for the latest `main` commit is not green (#523).
main_sha="$(read_gh api "repos/$GH_REPO/commits/main" --jq .sha)"
if ! main_runs="$(read_gh api "repos/$GH_REPO/actions/workflows/ci.yml/runs?branch=main&event=push&per_page=1" --jq '
  .workflow_runs[0] // empty
  | [.status, (.conclusion // ""), (.html_url // ""), (.id | tostring), (.head_sha // "")]
  | join("\u001f")' 2>&1)"; then
  if grep -q 'HTTP 404' <<<"$main_runs"; then
    echo "::notice::No ci workflow (ci.yml); skipping the main ci gate for PR #$number." | tee -a "$GITHUB_STEP_SUMMARY"
  else
    echo "::error::Could not read ci runs on main: $main_runs"
    echo "- PR #$number: could not read ci runs on main; not merged." >> "$GITHUB_STEP_SUMMARY"
    exit 1
  fi
elif [ -z "$main_runs" ]; then
  echo "::error::No ci run found for main commit $main_sha; not merging PR #$number."
  echo "- PR #$number: no ci run found on main ($main_sha); not merged." >> "$GITHUB_STEP_SUMMARY"
  exit 1
else
  IFS=$'\x1f' read -r main_status main_conclusion main_url main_run_id main_run_sha <<<"$main_runs"
  if [ "$main_run_sha" != "$main_sha" ]; then
    echo "::error::No ci run found for main commit $main_sha (the latest is for ${main_run_sha:-an unknown commit}); not merging PR #$number."
    echo "- PR #$number: no ci run found on main ($main_sha); not merged." >> "$GITHUB_STEP_SUMMARY"
    exit 1
  fi
  if [ "$main_status" != "completed" ] || [ "$main_conclusion" != "success" ]; then
    main_state="${main_conclusion:-$main_status}"
    echo "::error::Latest ci run on main commit $main_sha is $main_state${main_url:+ ($main_url)}; not merging PR #$number until main is green."
    echo "- PR #$number: main ci is $main_state${main_url:+ ([run]($main_url))}; not merged." >> "$GITHUB_STEP_SUMMARY"
    exit 1
  fi
  echo "Main ci is green for commit $main_sha (run $main_run_id)."
fi

# pr-auto-rebase.yml skips release-please branches, so BEHIND is the ordinary state of a release
# PR rather than an edge case: refresh the branch and stay in the run, because the next schedule is
# a week away. DIRTY cannot be fixed here and needs a person. BLOCKED is not skipped: a pull request
# reads BLOCKED while its checks are still running, so the wait below decides, and `gh pr merge`
# fails the run when something else blocks it (a missing review, an unresolved thread).
case "$state" in
  BEHIND)
    if ! gh pr update-branch "$number" --repo "$GH_REPO" --rebase; then
      echo "::error::Could not rebase PR #$number; it needs a manual rebase."
      echo "- PR #$number: could not be rebased; not merged." >> "$GITHUB_STEP_SUMMARY"
      exit 1
    fi
    echo "- PR #$number: was BEHIND, rebased; waiting for the checks of the new head." >> "$GITHUB_STEP_SUMMARY"
    ;;
  DIRTY)
    echo "::error::PR #$number has conflicts with the base branch; not merging."
    echo "- PR #$number: has conflicts; not merged." >> "$GITHUB_STEP_SUMMARY"
    exit 1
    ;;
esac

tries="${CHECKS_WAIT_TRIES:-20}"
interval="${CHECKS_INTERVAL:-15}"
checks() { read_gh pr checks "$number" --repo "$GH_REPO" "$@"; }

# The checks of a freshly pushed release branch take a moment to be reported; until then gh says "no checks reported".
for ((try = 1; ; try++)); do
  out="$(checks 2>&1 || true)"
  [[ "$out" == *"no checks reported"* ]] || break
  if [ "$try" -ge "$tries" ]; then
    echo "::error::PR #$number has no checks after $tries tries; not merging."
    echo "- PR #$number: no checks reported; not merged." >> "$GITHUB_STEP_SUMMARY"
    exit 1
  fi
  sleep "$interval"
done

if ! checks --watch --fail-fast --interval "$interval"; then
  echo "::error::PR #$number has a failing check; not merging."
  echo "- PR #$number: a check failed; not merged." >> "$GITHUB_STEP_SUMMARY"
  exit 1
fi

config="${RELEASE_CONFIG:-release-please-config.json}"
manifest="${RELEASE_MANIFEST:-.release-please-manifest.json}"
type_files="${RELEASE_TYPE_FILES:-}"
[ -n "$type_files" ] || type_files='{}'

# One path per line. A path that starts with / is relative to the repository root, any other to the package; "." is the root.
allowed_files() {
  jq -r --arg manifest "$manifest" --argjson types "$type_files" '
    def under($pkg; $file):
      if ($file | startswith("/")) then $file[1:] elif $pkg == "." then $file else "\($pkg)/\($file)" end;
    . as $c
    | $manifest,
      (($c.packages // {}) | to_entries[] | .key as $pkg | .value as $p
        | ($p["release-type"] // $c["release-type"] // "node") as $type
        | under($pkg; $p["changelog-path"] // $c["changelog-path"] // "CHANGELOG.md"),
          (($p["extra-files"] // $c["extra-files"] // [])[] | under($pkg; if type == "string" then . else .path end)),
          (if $type == "simple" then under($pkg; $p["version-file"] // $c["version-file"] // "version.txt")
           elif $types[$type] then ($types[$type][] | under($pkg; .))
           else error("release-type \($type) is not one this check knows the files of: simple\($types | keys | map(", " + .) | join(""))") end))
  ' "$config"
}

refuse() {
  echo "- PR #$number: $1; not merged." >> "$GITHUB_STEP_SUMMARY"
  exit 1
}

if ! allowed="$(allowed_files)"; then
  echo "::error::Cannot read $config, so the files a release PR may change are unknown; not merging PR #$number."
  refuse "the release files are unknown"
fi

# --json files lists at most 100 files, so a list of exactly 100 may be cut off and is not read as complete.
files="$(gh pr view "$number" --repo "$GH_REPO" --json files --jq '.files[].path')"
count="$(grep -c . <<<"$files" || true)"
if [ "$count" -eq 0 ]; then
  echo "::error::PR #$number: GitHub listed no changed files; not merging."
  refuse "no changed files listed"
fi
if [ "$count" -ge 100 ]; then
  echo "::error::PR #$number: GitHub listed $count changed files, the most it lists, so the list may be cut off; not merging."
  refuse "too many changed files to check"
fi

outside=0
while IFS= read -r file; do
  [ -n "$file" ] || continue
  if ! grep -qxF -- "$file" <<<"$allowed"; then
    echo "::error::PR #$number changes $file, which a release pull request may not change."
    outside=1
  fi
done <<<"$files"
if [ "$outside" -ne 0 ]; then
  refuse "changes files outside the release files"
fi

gh pr merge "$number" --repo "$GH_REPO" --squash --delete-branch
echo "- PR #$number: merged." >> "$GITHUB_STEP_SUMMARY"
