#!/usr/bin/env bash
#
# betterleaks-scan.sh
#
# Scans for committed secrets with betterleaks: the commits a pull request or a push
# adds, or the whole history (MODE=full) on a scheduled or manual run. Run by the
# secret-scan workflow from the root of a full-depth checkout. Findings are redacted.
#
# The range is BASE..HEAD. When BASE is empty, all zeros (a new branch) or not in the
# clone (a force push), it falls back to every commit reachable from HEAD.
#
# The repository's .github/betterleaks.toml (or a root .betterleaks.toml) is passed with --config when there is one;
# betterleaks does not load it on its own.
#
# Usage:  betterleaks-scan.sh
# Env:    MODE    range (default) or full
#         BASE    the commit before the change (pull request base, or the push's `before`)
#         HEAD    the commit after it (default HEAD)
#         REPORT  the JSON report to write (default betterleaks.json)
# Writes: $REPORT, and `outcome` (clean, leaks or error) and `range` to $GITHUB_OUTPUT.
# Exit:   0. The workflow fails on `outcome` after it has posted the comment.

set -uo pipefail

MODE="${MODE:-range}"
BASE="${BASE:-}"
HEAD="${HEAD:-HEAD}"
REPORT="${REPORT:-betterleaks.json}"
LEAK_EXIT=3

log_opts=()
if [ "$MODE" = full ]; then
  range="the whole history"
elif [ -z "$BASE" ] || [ -z "${BASE//0/}" ] || ! git cat-file -e "${BASE}^{commit}" 2> /dev/null; then
  range="every commit reachable from ${HEAD:0:12}"
  log_opts=("--log-opts=${HEAD}")
else
  range="${BASE:0:12}..${HEAD:0:12}"
  log_opts=("--log-opts=${BASE}..${HEAD}")
fi

config=()
for file in .github/betterleaks.toml .betterleaks.toml; do
  if [ -f "$file" ]; then
    config=(--config "$file")
    break
  fi
done

betterleaks git . --no-banner --redact --exit-code "$LEAK_EXIT" --report-format json --report-path "$REPORT" \
  ${config[@]+"${config[@]}"} ${log_opts[@]+"${log_opts[@]}"}
code=$?

case "$code" in
  0) outcome=clean ;;
  "$LEAK_EXIT") outcome=leaks ;;
  *) outcome=error ;;
esac

echo "betterleaks scanned ${range}: ${outcome} (exit ${code})"
{
  echo "outcome=${outcome}"
  echo "range=${range}"
} >> "${GITHUB_OUTPUT:-/dev/null}"
