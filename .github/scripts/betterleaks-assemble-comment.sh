#!/usr/bin/env bash
#
# betterleaks-assemble-comment.sh
#
# Builds comment.md, the body of the "## Secret scan" pull request comment, from the
# betterleaks JSON report and the outcome of betterleaks-scan.sh. Run by the
# secret-scan workflow; the comment is found by its author and heading and updated in
# place by the workflow's own steps, so this script only writes the text.
#
# The table names the rule, file, line and commit of each finding. It never shows the
# secret or the matched text, even though the report is already redacted.
#
# Usage:  betterleaks-assemble-comment.sh <betterleaks.json>
# Env:    OUTCOME              clean, leaks or error (from betterleaks-scan.sh)
#         RANGE                what was scanned (from betterleaks-scan.sh)
#         BETTERLEAKS_VERSION  the pinned version
#         RUN_URL              link to the workflow run (optional)
# Writes: comment.md

set -uo pipefail

JSON="${1:-betterleaks.json}"
OUTCOME="${OUTCOME:-error}"
RANGE="${RANGE:-the scanned commits}"
VERSION="${BETTERLEAKS_VERSION:-}"
RUN_URL="${RUN_URL:-}"
MAX_ROWS=50

escape() { sed -e 's/&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g' -e 's/`/\&#96;/g' -e 's/@/\&#64;/g' -e 's/|/\&#124;/g'; }

rows=""
count=0
if jq -e 'type == "array"' "$JSON" > /dev/null 2>&1; then
  count="$(jq 'length' "$JSON")"
  rows="$(jq -r '.[] | [(.RuleID // "" | tostring), (.File // "" | tostring), (.StartLine // "" | tostring), (.Commit // "" | tostring | .[0:12])] | @tsv' "$JSON")"
fi

{
  echo "## Secret scan"
  echo
  case "$OUTCOME" in
    clean)
      echo "**PASS**: betterleaks ${VERSION} found no secrets in ${RANGE}."
      ;;
    leaks)
      if [ "$count" -gt 0 ]; then
        echo "**FAIL**: betterleaks ${VERSION} found ${count} secret(s) in ${RANGE}."
      else
        echo "**FAIL**: betterleaks ${VERSION} found secrets in ${RANGE}, but its report could not be read. The findings are in the run log."
      fi
      ;;
    *)
      echo "**ERROR**: betterleaks did not finish, so ${RANGE} is not scanned. The cause is in the run log."
      ;;
  esac
  if [ "$OUTCOME" = leaks ] && [ -n "$rows" ]; then
    echo
    echo "| Rule | File | Line | Commit |"
    echo "| --- | --- | --- | --- |"
    head -n "$MAX_ROWS" <<< "$rows" \
      | while IFS=$'\t' read -r rule file line commit; do
        printf '| %s | %s | %s | %s |\n' "$(printf '%s' "$rule" | escape)" "$(printf '%s' "$file" | escape)" \
          "$(printf '%s' "$line" | escape)" "$(printf '%s' "$commit" | escape)"
      done
    if [ "$count" -gt "$MAX_ROWS" ]; then
      echo
      echo "and $((count - MAX_ROWS)) more."
    fi
  fi
  if [ "$OUTCOME" = leaks ]; then
    echo
    echo "A secret that reached a commit is in the history: rotate it, then remove it. A false positive is allow-listed in \`.github/betterleaks.toml\`."
  fi
  echo
  echo "Values are redacted.${RUN_URL:+ ([run](${RUN_URL}))}"
} > comment.md
