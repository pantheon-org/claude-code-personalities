#!/usr/bin/env bash
# shellcheck disable=SC2016 # the backticks in single quotes are Markdown, not a command
#
# scaffold-check-comment.sh
#
# Builds the body of the pull request comment of the Scaffold check job: which step failed and the command that fixes it, or that the check
# passes. The workflow finds the comment by the marker on its first line and replaces it.
#
# Usage: scaffold-check-comment.sh [comment.md]
# Env:   INSTALL_OUTCOME  outcome of `mise install --locked` (success, failure, skipped or cancelled)
#        CHECK_OUTCOME    outcome of `pantheon-scaffold check`
#        CHECK_LOG        the output of the check (optional)
#        RUN_URL          link to the workflow run (optional)

set -uo pipefail

out="${1:-comment.md}"
install="${INSTALL_OUTCOME:-skipped}"
check="${CHECK_OUTCOME:-skipped}"
log="${CHECK_LOG:-}"
run_url="${RUN_URL:-}"
max_rows=50

# A file name or a line of the log is text of the pull request: it must not end a code span, open a tag or mention anyone.
defuse() { sed -e "s/\`/'/g" -e 's/</\&lt;/g' -e 's/>/\&gt;/g' -e 's/@/(at)/g'; }

drifted=""
if [ -f "$log" ]; then
  # The lines `check` prints for a drifted file are indented by two spaces; its diffs are indented by four.
  drifted="$(sed -n -E 's/^  ([^ ].*): (missing|different|mode)$/\1\t\2/p' "$log")"
fi

{
  echo "<!-- scaffold-check-report -->"
  echo "## Scaffold check"
  echo
  if [ "$install" = failure ]; then
    echo "**FAIL**: the step \`mise install --locked\` failed, so nothing was checked."
    echo
    echo "A tool is missing from the lock file or the lock is stale: run \`mise lock\` and commit \`mise.lock\`."
  elif [ "$check" = failure ] && [ -n "$drifted" ]; then
    echo "**FAIL**: \`pantheon-scaffold check\` found files that differ from what the scaffold config renders."
    echo
    head -n "$max_rows" <<< "$drifted" | while IFS=$'\t' read -r path reason; do
      printf -- '- `%s` (%s)\n' "$(printf '%s' "$path" | defuse)" "$reason"
    done
    count="$(wc -l <<< "$drifted" | tr -d ' ')"
    if [ "$count" -gt "$max_rows" ]; then echo "- and $((count - max_rows)) more"; fi
    echo
    echo "To fix it, run \`pantheon-scaffold render\` and commit the result. To keep your own version of a file, make it a Preset."
  elif [ "$check" = failure ]; then
    echo "**FAIL**: \`pantheon-scaffold check\` failed. Its errors:"
    echo
    echo '```text'
    if [ -f "$log" ]; then { grep -E '^error' "$log" || tail -n 20 "$log"; } | head -n 20 | defuse; fi
    echo '```'
  elif [ "$check" = success ]; then
    echo "**PASS**: the files match what the scaffold config renders."
  else
    echo "**FAIL**: the job stopped before the check ran. The step that failed is in the run log."
  fi
  if [ -n "$run_url" ]; then
    echo
    echo "([run](${run_url}))"
  fi
} > "$out"
