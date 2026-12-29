#!/usr/bin/env bash
# Checks the agent docs with ctxharness and writes the advisory report to the file named by $1 (default comment.md) and to the job summary.
#
#   - `ctxharness scan` reads each agent doc that exists and checks that every path it names exists. A doc is scanned as a copy, under a
#     folder in the repository that is removed at the end, with each entry of the ignore file un-backticked first, so a name that is not a
#     path in this repository (a glob, an extension, a gitignored folder) is not reported.
#   - `ctxharness run` checks the assertions in the config, when it exists.
#
# When CTXHARNESS_STATE_DIR is set, the script also leaves, for each kind of finding (scan, run), KIND.status (drift, pass or unchecked) and
# KIND.log there, for ctxharness-file-issues.sh to keep one tracked issue per kind.
#
# The report is advisory: this script exits 0 whatever ctxharness finds, and says what it found in a ::warning:: line.
#
# Environment: CTXHARNESS_VERSION (required); CTXHARNESS_BIN (default ctxharness, on the PATH); CTXHARNESS_CONFIG (default .ctxharness.yml); CTXHARNESS_IGNORE (default .ctxharness-ignore,
# one name per line, # starts a comment); CTXHARNESS_DOCS (default "AGENTS.md CLAUDE.md"); RUN_URL (optional, linked from the report);
# CTXHARNESS_STATE_DIR (optional, see above).
set -uo pipefail

out="${1:-comment.md}"
version="${CTXHARNESS_VERSION:?CTXHARNESS_VERSION is required}"
# A consumer keeps both under .github/; a repository that keeps its own has them at the root.
config="${CTXHARNESS_CONFIG:-.github/ctxharness.yml}"
[ -n "${CTXHARNESS_CONFIG:-}" ] || [ -f "$config" ] || config=.ctxharness.yml
ignore="${CTXHARNESS_IGNORE:-.github/ctxharness-ignore}"
[ -n "${CTXHARNESS_IGNORE:-}" ] || [ -f "$ignore" ] || ignore=.ctxharness-ignore
docs="${CTXHARNESS_DOCS:-AGENTS.md CLAUDE.md}"
work=".ctxharness-scan"
scan_log="$(mktemp)"
run_log="$(mktemp)"
max_bytes=30000
trap 'rm -rf "$work" "$scan_log" "$run_log"' EXIT

# The copy the workflow installed from its lockfile; without CTXHARNESS_BIN, the one on the PATH. Nothing is downloaded here.
bin="${CTXHARNESS_BIN:-ctxharness}"
ctxharness() { NO_COLOR=1 command "$bin" "$@"; }

# A copy of the doc with every ignored name un-backticked, so scan does not read it as a path claim.
filtered_copy() {
  local doc="$1" copy="$work/$1" text entry
  mkdir -p "$(dirname "$copy")"
  text="$(cat "$doc")"
  if [ -f "$ignore" ]; then
    while IFS= read -r entry || [ -n "$entry" ]; do
      entry="${entry%%#*}"
      entry="$(printf '%s' "$entry" | sed -E 's/^[[:space:]]+|[[:space:]]+$//g')"
      [ -n "$entry" ] || continue
      # The replacement is unquoted: before bash 4.4, which macOS's 3.2 predates, a quoted replacement
      # inside ${text//pat/rep} keeps its quotes in the result.
      text="${text//"\`${entry}\`"/${entry}}"
    done <"$ignore"
  fi
  printf '%s\n' "$text" >"$copy"
  printf '%s' "$copy"
}

scanned=0
problems=0
scan_problems=0
run_problems=0
for doc in $docs; do
  [ -f "$doc" ] || continue
  scanned=$((scanned + 1))
  copy="$(filtered_copy "$doc")"
  ctxharness scan "$copy" >>"$scan_log" 2>&1 || scan_problems=$((scan_problems + 1))
done
sed -i -e "s#${work}/##g" -e '/^Tip: /d' "$scan_log"

ran=false
if [ -f "$config" ]; then
  ran=true
  ctxharness run --config "$config" --no-trend >"$run_log" 2>&1 || run_problems=$((run_problems + 1))
fi
problems=$((scan_problems + run_problems))

if [ "$scanned" -eq 0 ] && [ "$ran" = false ]; then
  outcome=skipped
  verdict="**SKIPPED**: none of ${docs} exists and there is no \`${config}\`, so there is nothing to check."
elif [ "$problems" -eq 0 ]; then
  outcome=pass
  verdict="**PASS**: ctxharness ${version} found the agent docs in step with the repository."
else
  outcome=drift
  verdict="**DRIFT**: ctxharness ${version} reported a path, command or version in the agent docs that no longer holds, or could not run."
fi

# leave_state <kind> <checked?> <problems>: the status and log of one kind, for the issue-filing script.
leave_state() {
  [ -n "${CTXHARNESS_STATE_DIR:-}" ] || return 0
  local state=unchecked
  if [ "$2" = true ]; then
    if [ "$3" -eq 0 ]; then state=pass; else state=drift; fi
  fi
  mkdir -p "$CTXHARNESS_STATE_DIR"
  echo "$state" >"$CTXHARNESS_STATE_DIR/$1.status"
  cat "$4" >"$CTXHARNESS_STATE_DIR/$1.log"
}
scan_checked=false
if [ "$scanned" -gt 0 ]; then scan_checked=true; fi
leave_state scan "$scan_checked" "$scan_problems" "$scan_log"
leave_state run "$ran" "$run_problems" "$run_log"

run_link=""
if [ -n "${RUN_URL:-}" ]; then run_link=" ([run](${RUN_URL}))"; fi

# section <title> <log>: the log in a collapsed block, without colour codes and cut at max_bytes.
section() {
  [ -s "$2" ] || return 0
  echo
  echo "<details><summary>$1</summary>"
  echo
  echo '```text'
  sed -E 's/\x1b\[[0-9;]*[a-zA-Z]//g' "$2" | head -c "$max_bytes"
  echo
  echo '```'
  echo
  echo "</details>"
}

{
  echo "<!-- ctxharness-report -->"
  echo "## Agent docs"
  echo
  echo "${verdict}${run_link}"
  echo
  echo "This report is advisory and never fails the build. Skip a name that is not a path in \`${ignore}\`; the assertions are in \`${config}\`."
  section "Paths the agent docs name (ctxharness scan)" "$scan_log"
  section "Assertions (ctxharness run)" "$run_log"
} >"$out"

cat "$scan_log" "$run_log"
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then cat "$out" >>"$GITHUB_STEP_SUMMARY"; fi

case "$outcome" in
drift) echo "::warning::ctxharness reported agent-doc drift. See the job summary." ;;
skipped) echo "::notice::No agent docs and no ${config}: nothing was checked." ;;
pass) echo "ctxharness: the agent docs are in step." ;;
esac
exit 0
