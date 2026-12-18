#!/usr/bin/env bash
# Checks the agent docs with ctxharness and writes the advisory report to the file named by $1 (default comment.md) and to the job summary.
#
#   - `ctxharness scan` reads each agent doc that exists and checks that every path it names exists. A doc is scanned as a copy, under a
#     folder in the repository that is removed at the end, with each entry of the ignore file un-backticked first, so a name that is not a
#     path in this repository (a glob, an extension, a gitignored folder) is not reported.
#   - `ctxharness run` checks the assertions in the config, when it exists.
#
# The report is advisory: this script exits 0 whatever ctxharness finds, and says what it found in a ::warning:: line.
#
# Environment: CTXHARNESS_VERSION (required); CTXHARNESS_CONFIG (default .ctxharness.yml); CTXHARNESS_IGNORE (default .ctxharness-ignore,
# one name per line, # starts a comment); CTXHARNESS_DOCS (default "AGENTS.md CLAUDE.md"); RUN_URL (optional, linked from the report).
set -uo pipefail

out="${1:-comment.md}"
version="${CTXHARNESS_VERSION:?CTXHARNESS_VERSION is required}"
config="${CTXHARNESS_CONFIG:-.ctxharness.yml}"
ignore="${CTXHARNESS_IGNORE:-.ctxharness-ignore}"
docs="${CTXHARNESS_DOCS:-AGENTS.md CLAUDE.md}"
work=".ctxharness-scan"
scan_log="$(mktemp)"
run_log="$(mktemp)"
max_bytes=30000
trap 'rm -rf "$work" "$scan_log" "$run_log"' EXIT

ctxharness() { NO_COLOR=1 npx --yes "ctxharness@${version}" "$@"; }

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
for doc in $docs; do
  [ -f "$doc" ] || continue
  scanned=$((scanned + 1))
  copy="$(filtered_copy "$doc")"
  ctxharness scan "$copy" >>"$scan_log" 2>&1 || problems=$((problems + 1))
done
sed -i -e "s#${work}/##g" -e '/^Tip: /d' "$scan_log"

ran=false
if [ -f "$config" ]; then
  ran=true
  ctxharness run --config "$config" --no-trend >"$run_log" 2>&1 || problems=$((problems + 1))
fi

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
