#!/usr/bin/env bash
#
# release-automerge.sh
#
# Squash-merges the open release-please PR under the pantheon-ai-bot App token, so
# the workflows on the merge to main fire (a merge by GITHUB_TOKEN would not).
# Ported from pantheon-org/tekhne. Run by .github/workflows/release-automerge.yml.
# Env: GH_TOKEN (App token), GH_REPO (owner/name), CHECKS_TOKEN (optional: a token that may read checks, actions and pull requests, used
#      for the main ci gate and `gh pr checks` instead of GH_TOKEN), CHECKS_WAIT_TRIES (default 20), CHECKS_INTERVAL (seconds, default 15)
#      and EXTRA_CI_WORKFLOWS (optional: more workflow file names for the main ci gate, separated by spaces).
#
# A repository whose main has no required checks does not stop the merge of a release PR whose checks are pending or red, so this
# script gates it itself: it waits for the checks to be reported, watches them, and merges only when every one passed.
#
# It also refuses to merge while the latest push run of a CI workflow for the latest `main` commit is not completed successfully (#523,
# #1062). The CI workflows are those of CI_WORKFLOWS below that are on that commit: a repository's own `ci.yml`, and the build and test
# workflows the package renders, in both workflow layouts. Each one there has to be green. A run in which no job ran does not count. A
# repository with none of them gets a notice and skips this gate: its release merge is left to its own checks.
#
# A release PR changes only the files release-please writes, so the script also refuses to merge one that changes anything else: a
# mistake or a compromise would otherwise merge unreviewed under the App token (#348). The allowed set is read from the repository's
# own release-please-config.json, in the checkout of main the workflow makes, not from the pull request: the manifest, each package's
# changelog and extra files, and the version files of its release type. Only `simple` (version.txt, or its version-file) is built in;
# the workflow passes the files of any other type the repository uses in RELEASE_TYPE_FILES, a JSON object from a release type to the
# files it writes, relative to the package. A type that is neither fails the run rather than guess.
# Env: RELEASE_CONFIG (default .github/release-please-config.json, else the root file), RELEASE_MANIFEST (likewise), RELEASE_TYPE_FILES.
#
# A release PR whose branch is behind main is rebased and merged in the same run, not left to the next one: the schedule is weekly,
# so a deferred merge is a week away (#341). The checks of the rebased head are the ones the wait below watches.
#
# A release PR with the `release-paused` label is held (#987): it is not rebased or merged. The label is read again just before the
# merge, so a hold set while the checks run is honoured. A release PR is one whose head branch is in this repository, never a fork's.
# Env: RELEASE_PR_NUMBER (optional) limits the run to that release PR, for the /release command.

set -euo pipefail

# The release-please head branch starts with release-please--branches--main and may
# carry a component suffix, so match by prefix instead of passing --head.
only=""
if [ -n "${RELEASE_PR_NUMBER:-}" ]; then
  [[ "$RELEASE_PR_NUMBER" =~ ^[0-9]+$ ]] || { echo "::error::RELEASE_PR_NUMBER is not a number."; exit 1; }
  only=" | select(.number == $RELEASE_PR_NUMBER)"
fi
pr=$(gh pr list --repo "$GH_REPO" --state open \
  --json number,title,mergeStateStatus,isDraft,headRefName,isCrossRepository,labels \
  --jq '[.[] | select(.headRefName | startswith("release-please--branches--main")) | select(.isCrossRepository | not)'"$only"'][0] // empty')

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

hold_label="release-paused"
held() {
  echo "PR #$number is paused (label $hold_label); not merging. Comment /resume on it to release it." | tee -a "$GITHUB_STEP_SUMMARY"
  exit 0
}

if jq -e --arg label "$hold_label" 'any(.labels[]?; .name == $label)' <<<"$pr" > /dev/null; then
  held
fi

read_gh() { GH_TOKEN="${CHECKS_TOKEN:-$GH_TOKEN}" gh "$@"; }

# Refuse to merge while a CI push run for the latest `main` commit is not green (#523, #1062).
CI_WORKFLOWS=(ci.yml ci-testing.yml ci-inline-scripts.yml ci-mise.yml ci-bdd.yml)
# The language's own CI workflow, where the split layout renders one: the workflow that runs this script passes it.
for extra in ${EXTRA_CI_WORKFLOWS:-}; do CI_WORKFLOWS+=("$extra"); done
main_sha="$(read_gh api "repos/$GH_REPO/commits/main" --jq .sha)"

# Asking which files are on the commit, not asking for each workflow's runs: GitHub keeps the runs of a deleted or renamed workflow, so
# one left behind by a layout change would look like a main commit that was never tested, and would block every release.
if ! main_workflows="$(read_gh api "repos/$GH_REPO/contents/.github/workflows?ref=$main_sha" --jq '.[].name' 2>&1)"; then
  if grep -q 'HTTP 404' <<<"$main_workflows"; then
    main_workflows=""
  else
    echo "::error::Could not list the workflows on main: $main_workflows"
    echo "- PR #$number: could not list the workflows on main; not merged." >> "$GITHUB_STEP_SUMMARY"
    exit 1
  fi
fi

gated=0
# gate_main_run <workflow file>: exits unless the latest push run for main_sha is green; counts the workflow in gated when it ran a job.
gate_main_run() {
  local workflow="$1" runs status conclusion url run_id run_sha state
  if ! runs="$(read_gh api "repos/$GH_REPO/actions/workflows/$workflow/runs?branch=main&event=push&per_page=1" --jq '
    .workflow_runs[0] // empty
    | [.status, (.conclusion // ""), (.html_url // ""), (.id | tostring), (.head_sha // "")]
    | join("\u001f")' 2>&1)"; then
    echo "::error::Could not read $workflow runs on main: $runs"
    echo "- PR #$number: could not read $workflow runs on main; not merged." >> "$GITHUB_STEP_SUMMARY"
    exit 1
  fi
  if [ -z "$runs" ]; then
    echo "::error::No $workflow run found for main commit $main_sha; not merging PR #$number."
    echo "- PR #$number: no $workflow run found on main ($main_sha); not merged." >> "$GITHUB_STEP_SUMMARY"
    exit 1
  fi
  IFS=$'\x1f' read -r status conclusion url run_id run_sha <<<"$runs"
  if [ "$run_sha" != "$main_sha" ]; then
    echo "::error::No $workflow run found for main commit $main_sha (the latest is for ${run_sha:-an unknown commit}); not merging PR #$number."
    echo "- PR #$number: no $workflow run found on main ($main_sha); not merged." >> "$GITHUB_STEP_SUMMARY"
    exit 1
  fi
  if [ "$status" = "completed" ] && [ "$conclusion" = "skipped" ]; then
    echo "No job of $workflow ran for commit $main_sha; it does not gate."
    return 0
  fi
  if [ "$status" != "completed" ] || [ "$conclusion" != "success" ]; then
    state="${conclusion:-$status}"
    echo "::error::Latest $workflow run on main commit $main_sha is $state${url:+ ($url)}; not merging PR #$number until main is green."
    echo "- PR #$number: main $workflow is $state${url:+ ([run]($url))}; not merged." >> "$GITHUB_STEP_SUMMARY"
    exit 1
  fi
  echo "Main $workflow is green for commit $main_sha (run $run_id)."
  gated=$((gated + 1))
}

for workflow in "${CI_WORKFLOWS[@]}"; do
  grep -qxF -- "$workflow" <<<"$main_workflows" || continue
  gate_main_run "$workflow"
done
if [ "$gated" -eq 0 ]; then
  looked_for="$(printf '%s, ' "${CI_WORKFLOWS[@]}")"
  echo "::notice::No CI workflow ran a job on main (looked for ${looked_for%, }); skipping the main ci gate for PR #$number." | tee -a "$GITHUB_STEP_SUMMARY"
fi

# pr-auto-rebase.yml skips release-please branches, so BEHIND is the ordinary state of a release
# PR rather than an edge case: refresh the branch and stay in the run, because the next schedule is
# a week away. DIRTY cannot be fixed here and needs a person. BLOCKED is not skipped: a pull request
# reads BLOCKED while its checks are still running, so the wait below decides, and `gh pr merge`
# fails the run when something else blocks it (a missing review, an unresolved thread).
tries="${CHECKS_WAIT_TRIES:-20}"
interval="${CHECKS_INTERVAL:-15}"
head_oid() { gh pr view "$number" --repo "$GH_REPO" --json headRefOid --jq .headRefOid; }

case "$state" in
  BEHIND)
    old_head="$(head_oid)"
    if ! gh pr update-branch "$number" --repo "$GH_REPO" --rebase; then
      echo "::error::Could not rebase PR #$number; it needs a manual rebase."
      echo "- PR #$number: could not be rebased; not merged." >> "$GITHUB_STEP_SUMMARY"
      exit 1
    fi
    echo "- PR #$number: was BEHIND, rebased; waiting for the checks of the new head." >> "$GITHUB_STEP_SUMMARY"
    # Until the pull request shows the new head, gh reports the old head's checks (#1061).
    for ((try = 1; ; try++)); do
      [ "$(head_oid)" = "$old_head" ] || break
      if [ "$try" -ge "$tries" ]; then
        echo "::error::PR #$number still has its old head after $tries tries; not merging."
        echo "- PR #$number: the rebased head never appeared; not merged." >> "$GITHUB_STEP_SUMMARY"
        exit 1
      fi
      sleep "$interval"
    done
    ;;
  DIRTY)
    echo "::error::PR #$number has conflicts with the base branch; not merging."
    echo "- PR #$number: has conflicts; not merged." >> "$GITHUB_STEP_SUMMARY"
    exit 1
    ;;
esac

checks() { read_gh pr checks "$number" --repo "$GH_REPO" "$@"; }

# The checks of a freshly pushed release branch take a moment to be reported; until then gh says "no checks reported", and exits non-zero
# as it does for a failed check, from the watch too (#1061).
log="$(mktemp)"
trap 'rm -f "$log"' EXIT
for ((try = 1; ; try++)); do
  out="$(checks 2>&1 || true)"
  if [[ "$out" != *"no checks reported"* ]]; then
    if checks --watch --fail-fast --interval "$interval" 2>&1 | tee "$log"; then
      break
    fi
    if ! grep -q "no checks reported" "$log"; then
      echo "::error::PR #$number has a failing check; not merging."
      echo "- PR #$number: a check failed; not merged." >> "$GITHUB_STEP_SUMMARY"
      exit 1
    fi
  fi
  if [ "$try" -ge "$tries" ]; then
    echo "::error::PR #$number has no checks after $tries tries; not merging."
    echo "- PR #$number: no checks reported; not merged." >> "$GITHUB_STEP_SUMMARY"
    exit 1
  fi
  sleep "$interval"
done

# A consumer keeps both under .github/; a repository that keeps its own has them at the root.
config="${RELEASE_CONFIG:-.github/release-please-config.json}"
[ -n "${RELEASE_CONFIG:-}" ] || [ -f "$config" ] || config=release-please-config.json
manifest="${RELEASE_MANIFEST:-.github/release-please-manifest.json}"
[ -n "${RELEASE_MANIFEST:-}" ] || [ -f "$manifest" ] || manifest=.release-please-manifest.json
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

# The checks took a while: a hold set meanwhile still counts.
labels="$(gh pr view "$number" --repo "$GH_REPO" --json labels --jq '.labels[].name')"
if grep -qxF -- "$hold_label" <<<"$labels"; then
  held
fi

gh pr merge "$number" --repo "$GH_REPO" --squash --delete-branch
echo "- PR #$number: merged." >> "$GITHUB_STEP_SUMMARY"
