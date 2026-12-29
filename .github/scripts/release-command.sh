#!/usr/bin/env bash
#
# release-command.sh
#
# Answers the release commands a person comments on the release pull request (#986): /pause holds the release with the
# `release-paused` label, /resume removes it, and /release runs release-automerge.sh now, with all of its gates. Run by
# .github/workflows/release-command.yml.
#
# The command is the first line of the comment, exactly. It is obeyed only from a person with write access, on an open release pull
# request whose branch is in this repository. Nothing else of the comment is used.
#
# Env: GH_TOKEN (App token: labels and the merge, so the workflows that follow them start), REPLY_TOKEN (the workflow token, for the
#      answer, which then starts no workflow), GH_REPO, PR_NUMBER, SENDER, COMMENT_BODY, RUN_URL, and what release-automerge.sh reads.

set -euo pipefail

command="${COMMENT_BODY%%$'\n'*}"
command="${command%%[[:space:]]*}"
rest="${COMMENT_BODY%%$'\n'*}"
rest="${rest#"$command"}"
case "$command" in
  /pause | /resume | /release) ;;
  *) echo "Not a release command; nothing to do."; exit 0 ;;
esac
if [ -n "${rest//[[:space:]]/}" ]; then
  echo "Not a release command; nothing to do."
  exit 0
fi

permission="$(gh api "repos/$GH_REPO/collaborators/$SENDER/permission" --jq .permission)"
case "$permission" in
  admin | write) ;;
  *) echo "::notice::$command ignored: $SENDER does not have write access."; exit 0 ;;
esac

pull="$(gh api "repos/$GH_REPO/pulls/$PR_NUMBER" --jq '[.state, .head.ref, (.head.repo.full_name // ""), (.draft | tostring), ([.labels[].name] | join(","))] | join("\u001f")')"
IFS=$'\x1f' read -r state branch head_repo draft labels <<<"$pull"
if [ "$state" != "open" ] || [[ "$branch" != release-please--branches--main* ]] || [ "$head_repo" != "$GH_REPO" ]; then
  echo "::notice::$command ignored: #$PR_NUMBER is not an open release pull request."
  exit 0
fi

reply() { GH_TOKEN="$REPLY_TOKEN" gh api --method POST "repos/$GH_REPO/issues/$PR_NUMBER/comments" -f body="$1" > /dev/null; }
paused=false
[[ ",$labels," != *",release-paused,"* ]] || paused=true

case "$command" in
  /pause)
    if [ "$paused" = true ]; then
      reply "The release is already paused."
    else
      gh api --method POST "repos/$GH_REPO/issues/$PR_NUMBER/labels" -f 'labels[]=release-paused' > /dev/null
      reply "Release paused: it will not be merged until someone comments \`/resume\`."
    fi
    ;;
  /resume)
    if [ "$paused" = false ]; then
      reply "The release is not paused."
    else
      gh api --method DELETE "repos/$GH_REPO/issues/$PR_NUMBER/labels/release-paused" > /dev/null
      reply "Release resumed. Comment \`/release\` to release it now."
    fi
    ;;
  /release)
    if [ "$paused" = true ]; then
      reply "Not released: the release is paused. Comment \`/resume\` first."
    elif [ "$draft" = true ]; then
      reply "Not released: the pull request is a draft."
    else
      summary="$(mktemp)"
      status=0
      RELEASE_PR_NUMBER="$PR_NUMBER" GITHUB_STEP_SUMMARY="$summary" bash "$(dirname "$0")/release-automerge.sh" || status=$?
      cat "$summary" >> "$GITHUB_STEP_SUMMARY"
      result="$(cat "$summary")"
      if [ "$status" -ne 0 ]; then
        reply "Not released. ${result:-The merge script failed.} See [the run]($RUN_URL)."
      else
        reply "${result:-Nothing to release.} See [the run]($RUN_URL)."
      fi
      rm -f "$summary"
      exit "$status"
    fi
    ;;
esac
