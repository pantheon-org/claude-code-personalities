#!/usr/bin/env bash
#
# plumber-assemble-comment.sh
#
# Builds comment.md, the body of the "## Plumber" pull request comment, from the
# Plumber report. Run by the Plumber workflow on a pull request from the same
# repository; the comment is found by its author and its heading and updated in place
# by the workflow's own steps, so this script only writes the text.
#
# A missing or unreadable report gives a comment that says so, instead of leaving the
# findings of an earlier run on the page.
#
# Usage: plumber-assemble-comment.sh <results.json>
# Writes: comment.md
# Env:    RUN_URL  link to the workflow run (optional)

set -uo pipefail

JSON="${1:-results.json}"
RUN_URL="${RUN_URL:-}"
MAX_ROWS=25

if ! jq -e '.plumberScore.counts | type == "object"' "$JSON" > /dev/null 2>&1; then
  {
    echo "## Plumber"
    echo
    echo "Plumber produced no report for this run, most likely a transient scan error. Nothing is blocked on the report; run the check again to get one."
  } > comment.md
  exit 0
fi

count_of() {
  jq -r --arg s "$1" '(.plumberScore.counts[$s] // 0) | if type == "number" then floor else 0 end' "$JSON"
}
critical="$(count_of critical)"
high="$(count_of high)"
medium="$(count_of medium)"
low="$(count_of low)"
rows="$(jq -c '
  ({ critical: 0, high: 1, medium: 2, low: 3 }) as $order
  | [ (.plumberScore.codeLosses // [])[]
      | { severity: ((.severity // "") | ascii_downcase), code: ((.code // "") | tostring),
          count: ((.count // 0) | if type == "number" then floor else 0 end) }
      | select($order[.severity] != null and (.code | test("^[A-Za-z0-9._:-]+$"))) ]
  | sort_by([$order[.severity], .code])
' "$JSON")"

{
  echo "## Plumber"
  echo
  if [ "$critical" -gt 0 ]; then
    echo "**${critical} Critical finding(s)** block this pull request. High, Medium and Low findings never do."
  else
    echo "No Critical findings, so nothing blocks this pull request. High, Medium and Low findings never do."
  fi
  echo
  echo "| Critical | High | Medium | Low |"
  echo "| --- | --- | --- | --- |"
  echo "| ${critical} | ${high} | ${medium} | ${low} |"
  if [ "$(jq 'length' <<< "$rows")" -gt 0 ]; then
    echo
    echo "<details><summary>Findings by control</summary>"
    echo
    echo "| Severity | Control | Findings |"
    echo "| --- | --- | --- |"
    jq -r --argjson cap "$MAX_ROWS" '
      .[0:$cap][] | "| \(.severity | (.[0:1] | ascii_upcase) + .[1:]) | `\(.code)` | \(.count) |"
    ' <<< "$rows"
    if [ "$(jq 'length' <<< "$rows")" -gt "$MAX_ROWS" ]; then
      echo
      echo "and $(($(jq 'length' <<< "$rows") - MAX_ROWS)) more controls."
    fi
    echo
    echo "</details>"
  fi
  echo
  echo "The findings are Code Scanning alerts in the Security tab. What is on \`main\` is tracked in the open Plumber findings issue.${RUN_URL:+ ([run](${RUN_URL}))}"
} > comment.md
