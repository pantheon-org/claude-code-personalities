#!/usr/bin/env bash
#
# pr-agent-served-by.sh
#
# pr-agent's `config.output_run_details` puts the model that answered into the "Agent run details" block of
# each comment it posts (and into the pull request description for /describe), with "(fallback)" when a
# fallback model took over. It names the model, not the provider. This script reads that block from the
# pull request description and from the comments of github-actions[bot], adds a "Provider" line under the
# model line (provider, and primary or fallback), prints the same line to the job summary, and raises a
# `::warning::` when a fallback served. A block that already has a Provider line is skipped, so a rerun
# does not repeat itself, and pr-agent rewrites its own block (and so the line) on its next run.
# The review step is `continue-on-error`, so the job is green when every model failed. When that step failed, a
# review was asked for and no new comment carries run details, this script says that no review was made, in a
# `::warning::` and in the job summary. A description alone is not a review.
# Run by .github/workflows/pr-agent.yml after the pr-agent step. Advisory: its step never fails the job.
#
# Limits: it reads the English labels of the block (`config.response_language` other than English is not
# understood), and the provider comes from the configured provider list, not from the response.
#
# Env: GH_TOKEN, GH_REPO (owner/name)
#      PR_NUMBER           the pull request
#      PR_AGENT_PRIMARY    the model that was configured as primary (the variable PR_AGENT_MODEL, or the rendered one)
#      PR_AGENT_PROVIDERS  space-separated <model>=<provider> pairs, to name the provider of a model
#      PR_AGENT_OUTCOME    the `outcome` of the review step (its `conclusion` is always success); unset never warns
#      PR_AGENT_REVIEW_REQUESTED  "true" when the event asks for a review. A comment with another tool's command
#                          fails the review step too, because pr-agent does not know it, and no review is missing then

set -euo pipefail

: "${GH_REPO:?GH_REPO is required (owner/name)}"
: "${PR_NUMBER:?PR_NUMBER is required}"
primary="${PR_AGENT_PRIMARY:-}"
providers="${PR_AGENT_PROVIDERS:-}"
summary="${GITHUB_STEP_SUMMARY:-/dev/null}"

# provider_of <model>: the provider named for the model, else the litellm prefix of its id.
provider_of() {
  local pair
  for pair in $providers; do
    if [ "${pair%%=*}" = "$1" ]; then
      printf '%s' "${pair#*=}"
      return
    fi
  done
  case "$1" in
    */*) printf '%s' "${1%%/*}" ;;
    *) printf 'unknown' ;;
  esac
}

# describe_served <value of the model line>: prints the text of the Provider line, then on a second line "primary" or "fallback".
describe_served() {
  local value="$1" served=() item role=primary entry="" m
  value="${value%$'\r'}"
  case "$value" in *fallback*) role=fallback ;; esac
  value="${value% (fallback)}"
  value="${value% (includes fallback)}"
  while IFS= read -r item; do served+=("$item"); done < <(printf '%s\n' "$value" | tr ',' '\n' | sed 's/^ *//; s/ *$//')
  for m in "${served[@]}"; do
    if [ "$m" != "$primary" ]; then role=fallback; fi
  done
  if [ "${#served[@]}" -eq 1 ]; then
    entry="$(provider_of "${served[0]}") ($role)"
  else
    for m in "${served[@]}"; do
      if [ -n "$entry" ]; then entry="$entry, "; fi
      if [ "$m" = "$primary" ]; then entry="$entry$m via $(provider_of "$m") (primary)"; else entry="$entry$m via $(provider_of "$m") (fallback)"; fi
    done
  fi
  printf '%s\n%s\n' "$entry" "$role"
}

found=0
reviewed=0
heading_done=0

# review_missing: the review step failed, a review was asked for, and no new comment was found.
review_missing() {
  [ "${PR_AGENT_OUTCOME:-}" = failure ] && [ "${PR_AGENT_REVIEW_REQUESTED:-}" = true ] && [ "$reviewed" -eq 0 ]
}

# On exit and not at the end, so that a failed read of GitHub does not lose the warning.
# shellcheck disable=SC2329 # the EXIT trap calls it
warn_no_review() {
  if ! review_missing; then return; fi
  printf '\n### PR Agent: no review\n\nNo review was made: the review step failed and posted no comment. The job is green because the review is advisory.\n' >> "$summary"
  echo "::warning::PR Agent: no review was made: the review step failed and posted no comment. The job is green because the review is advisory. The log of the review step says why; comment /review on the pull request to try again."
}
trap warn_no_review EXIT

# report <what> <model line value> <provider line> <role>
report() {
  local what="$1" value="$2" line="$3" role="$4" served
  served="${value% (fallback)}"
  served="${served% (includes fallback)}"
  if [ "$heading_done" -eq 0 ]; then
    printf '### PR Agent: model and provider\n\n' >> "$summary"
    heading_done=1
  fi
  printf -- '- The %s was written by %s, provider %s.\n' "$what" "$served" "$line" >> "$summary"
  echo "PR Agent: the $what was written by $served, provider $line."
  if [ "$role" = fallback ]; then
    echo "::warning::PR Agent: the primary model ${primary:-"(unset)"} did not answer; the fallback $served wrote the $what (provider $line)."
  fi
}

# annotate <body>: the body with the Provider line under its first model line.
annotate() {
  printf '%s\n' "$1" | awk -v line="$2" '{ print } !done && /^- Models?: / { print line; done = 1 }'
}

# handle <what> <patch path> <body>
handle() {
  local what="$1" path="$2" body="$3" model_line value described line role new
  case "$body" in *"- Provider: "*) return ;; esac
  model_line="$(printf '%s\n' "$body" | grep -m1 -E '^- Models?: ' || true)"
  if [ -z "$model_line" ]; then return; fi
  value="${model_line#- Model*: }"
  described="$(describe_served "$value")"
  line="$(printf '%s\n' "$described" | sed -n 1p)"
  role="$(printf '%s\n' "$described" | sed -n 2p)"
  found=$((found + 1))
  if [ "$what" = comment ]; then reviewed=1; fi
  new="$(annotate "$body" "- Provider: $line")"
  if ! gh api -X PATCH "$path" -f body="$new" > /dev/null; then
    echo "::warning::PR Agent: could not add the provider line to the $what; its model is still named in the run details."
  fi
  report "$what" "${value%$'\r'}" "$line" "$role"
}

pr_body="$(gh api "repos/$GH_REPO/pulls/$PR_NUMBER" -q '.body // ""')"
case "$pr_body" in
  *"Agent run details"*) handle "description" "repos/$GH_REPO/pulls/$PR_NUMBER" "$pr_body" ;;
  *) ;;
esac

ids="$(gh api --paginate "repos/$GH_REPO/issues/$PR_NUMBER/comments?per_page=100" \
  -q '.[] | select(.user.login == "github-actions[bot]" and (.body | contains("Agent run details"))) | .id')"
while IFS= read -r id; do
  if [ -z "$id" ]; then continue; fi
  body="$(gh api "repos/$GH_REPO/issues/comments/$id" -q '.body')"
  handle "comment" "repos/$GH_REPO/issues/comments/$id" "$body"
done <<< "$ids"

if [ "$found" -eq 0 ] && ! review_missing; then
  echo "::notice::PR Agent: no new comment with run details was found, so no model or provider is reported (the run may have failed, or every comment is already reported)."
fi
exit 0
