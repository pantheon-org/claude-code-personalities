#!/usr/bin/env bash
#
# plumber-file-issues.sh
#
# Keeps one rolling GitHub issue for the High, Medium and Low findings of the Plumber
# scan, so a finding that never blocks a pull request is still seen. Run by the
# Plumber workflow on a push to main and on the weekly schedule, both of which scan
# the state of main; the step is continue-on-error, so filing never blocks anything.
# Critical findings are not listed: they block the pull request.
#
# The issue is found by its exact title, a marker in its body and a bot author, and
# never by search, which lags and does not index HTML comments. The marker holds a
# fingerprint of the set of controls (severity and code, not the counts):
#   - No issue and findings: one is created.
#   - An open issue: its body is replaced when it changed, nothing else is touched.
#   - Findings and the newest issue is closed: a person closed it. It stays closed
#     while the set of controls is the same, and a new issue is filed when it
#     differs. An issue this script closed carries the fingerprint "none", so
#     findings that come back always get a new issue.
#   - No findings and an open issue: it is closed with a comment, after its marker
#     is set to "none".
#
# Nothing is filed or closed unless the report is readable, so a transient scan error
# (no results.json) leaves the issue as it is.
#
# After a write the stored body is read back and compared with what was sent; a
# mismatch is a warning and fails this step (never the pull request).
#
# Usage: plumber-file-issues.sh <results.json>   (the report of the Plumber action)
# Env:   GITHUB_REPOSITORY  owner/name (required)
#        GITHUB_SERVER_URL  default https://github.com
#        RUN_URL            link to the workflow run (optional)

set -uo pipefail

JSON="${1:-}"
REPO="${GITHUB_REPOSITORY:-}"
SERVER="${GITHUB_SERVER_URL:-https://github.com}"
RUN_URL="${RUN_URL:-}"
TITLE="Plumber findings (High, Medium, Low)"
MAX_ROWS=200

if [ -z "$JSON" ] || [ -z "$REPO" ]; then
  echo "usage: GITHUB_REPOSITORY=owner/name plumber-file-issues.sh <results.json>" >&2
  exit 2
fi

if ! jq -e '.plumberScore.counts | type == "object"' "$JSON" > /dev/null 2>&1; then
  echo "::warning::No usable Plumber report in ${JSON}; no issue filed or closed."
  exit 0
fi

BODY_FILE="$(mktemp)"
trap 'rm -f "$BODY_FILE"' EXIT

count_of() {
  jq -r --arg s "$1" '(.plumberScore.counts[$s] // 0) | if type == "number" then floor else 0 end' "$JSON"
}
HIGH="$(count_of high)"
MEDIUM="$(count_of medium)"
LOW="$(count_of low)"
TOTAL=$((HIGH + MEDIUM + LOW))

# One row per control: severity, code and the number of findings. A code that is not a
# plain identifier is dropped with a warning, so it never reaches a table cell.
ALL_ROWS="$(jq -c '
  [ (.plumberScore.codeLosses // [])[]
    | { severity: ((.severity // "") | ascii_downcase), code: ((.code // "") | tostring),
        count: ((.count // 0) | if type == "number" then floor else 0 end) }
    | select(.severity == "high" or .severity == "medium" or .severity == "low") ]
' "$JSON")"
ROWS="$(jq -c '
  ({ high: 0, medium: 1, low: 2 }) as $order
  | map(select(.code | test("^[A-Za-z0-9._:-]+$")))
  | sort_by([$order[.severity], .code])
' <<< "$ALL_ROWS")"
SKIPPED=$(($(jq 'length' <<< "$ALL_ROWS") - $(jq 'length' <<< "$ROWS")))
if [ "$SKIPPED" -gt 0 ]; then
  echo "::warning::Skipping ${SKIPPED} finding(s) whose code is not a plain identifier."
fi

HAS_FINDINGS=0
if [ "$TOTAL" -gt 0 ] || [ "$(jq 'length' <<< "$ROWS")" -gt 0 ]; then
  HAS_FINDINGS=1
fi

FINGERPRINT="$(jq -r '.[] | "\(.severity) \(.code)"' <<< "$ROWS" | sha256sum | cut -c1-16)"

marker() {
  printf '<!-- plumber-findings: %s -->' "$1"
}

run_link() {
  if [ -n "$RUN_URL" ]; then
    printf ' ([run](%s))' "$RUN_URL"
  fi
}

# render_body: writes the issue body to $BODY_FILE. It holds no run link, so two runs over
# the same findings write the same text and the issue is edited only when it changed.
render_body() {
  local rows total_rows
  rows="$(jq 'length' <<< "$ROWS")"
  total_rows="$rows"
  {
    echo "## What"
    echo ""
    echo "[Plumber](https://github.com/getplumber/plumber) reports ${HIGH} High, ${MEDIUM} Medium and ${LOW} Low finding(s) in the workflows on \`main\`. They are Code Scanning alerts in the [Security tab](${SERVER}/${REPO}/security/code-scanning) and never block a pull request."
    echo ""
    if [ "$rows" -gt 0 ]; then
      echo "| Severity | Control | Findings |"
      echo "| --- | --- | --- |"
      jq -r --argjson cap "$MAX_ROWS" '
        .[0:$cap][] | "| \(.severity | (.[0:1] | ascii_upcase) + .[1:]) | `\(.code)` | \(.count) |"
      ' <<< "$ROWS"
      if [ "$total_rows" -gt "$MAX_ROWS" ]; then
        echo ""
        echo "and $((total_rows - MAX_ROWS)) more controls."
      fi
      echo ""
    fi
    echo "Filed automatically; one issue is kept. The run on \`main\` refreshes it when the findings change and closes it once no High, Medium or Low finding is left."
    echo ""
    echo "## Done when"
    echo ""
    echo "- Plumber reports no High, Medium or Low finding on \`main\`."
    echo ""
    marker "$FINGERPRINT"
    echo ""
  } > "$BODY_FILE"
}

# The newest issue, of any state, with this title, the marker and a bot author.
if ! ISSUES="$(gh issue list --repo "$REPO" --state all --limit 200 \
  --json number,title,state,body,author 2> /dev/null)"; then
  echo "::warning::Could not list the issues; nothing filed or closed."
  exit 1
fi
CURRENT="$(jq -c --arg t "$TITLE" '
  [ .[]
    | select(.title == $t
             and ((.body // "") | contains("<!-- plumber-findings: "))
             and ((.author.is_bot // false) or ((.author.login // "") | test("github-actions"))))
  ] | sort_by(.number) | last // empty
' <<< "$ISSUES")"
NUMBER=""
STATE=""
STORED=""
if [ -n "$CURRENT" ]; then
  NUMBER="$(jq -r '.number' <<< "$CURRENT")"
  STATE="$(jq -r '.state | ascii_upcase' <<< "$CURRENT")"
  STORED="$(jq -r '.body // "" | capture("<!-- plumber-findings: (?<fp>[^ ]+) -->") | .fp' <<< "$CURRENT" 2> /dev/null || true)"
fi

status=0

# verify_body <number>: the stored body must be what was sent.
verify_body() {
  local stored expected
  stored="$(gh issue view "$1" --repo "$REPO" --json body -q .body < /dev/null 2> /dev/null | tr -d '\r')"
  expected="$(cat "$BODY_FILE")"
  if [ "$stored" != "$expected" ]; then
    echo "::warning::The body stored on #${1} does not match what was sent; check it by hand."
    status=1
  else
    echo "Checked #${1}: the stored body matches what was sent."
  fi
}

if [ "$HAS_FINDINGS" -eq 1 ]; then
  render_body
  if [ -z "$NUMBER" ] || { [ "$STATE" = "CLOSED" ] && [ "$STORED" != "$FINGERPRINT" ]; }; then
    if url="$(gh issue create --repo "$REPO" --title "$TITLE" --body-file "$BODY_FILE" < /dev/null)"; then
      echo "Filed ${url}."
      verify_body "${url##*/}"
    else
      echo "::warning::Could not file the issue."
      status=1
    fi
  elif [ "$STATE" = "CLOSED" ]; then
    echo "#${NUMBER} was closed by a person and the controls are the same; leaving it closed."
  elif [ "$(jq -r '.body // "" | gsub("\r"; "")' <<< "$CURRENT")" != "$(cat "$BODY_FILE")" ]; then
    if gh issue edit "$NUMBER" --repo "$REPO" --body-file "$BODY_FILE" < /dev/null; then
      verify_body "$NUMBER"
    else
      echo "::warning::Could not refresh #${NUMBER}."
      status=1
    fi
  else
    echo "#${NUMBER} is up to date."
  fi
elif [ "$STATE" = "OPEN" ]; then
  # Mark the body before closing, so that findings that come back get a new issue.
  jq -r '.body // "" | gsub("\r"; "")' <<< "$CURRENT" |
    sed "s/<!-- plumber-findings: [^ ]* -->/$(marker none)/" > "$BODY_FILE"
  if gh issue edit "$NUMBER" --repo "$REPO" --body-file "$BODY_FILE" < /dev/null &&
    gh issue close "$NUMBER" --repo "$REPO" --reason completed \
      --comment "Plumber no longer reports a High, Medium or Low finding on \`main\`$(run_link). Closing automatically; a new issue is filed if findings come back." \
      < /dev/null; then
    echo "Closed #${NUMBER}."
  else
    echo "::warning::Could not close #${NUMBER}."
    status=1
  fi
else
  echo "No High, Medium or Low findings; no issue to file."
fi

exit "$status"
