#!/usr/bin/env bash
#
# ctxharness-file-issues.sh
#
# Keeps a GitHub issue open for the agent-doc drift that ctxharness reports, so
# the drift is tracked on `main` and not only in a pull request comment that goes
# when the pull request merges. Run by the agent-docs workflow after
# ctxharness-report.sh; the step is continue-on-error, so filing never fails the
# build.
#
# One issue per kind of finding, not one per run:
#   - scan: a path the agent docs name that does not exist (`ctxharness scan`).
#   - run:  an assertion in .github/ctxharness.yml that fails (`ctxharness run`).
#
# An open issue is found by the marker "<!-- ctxharness-drift: KIND -->" in its
# body, or, for an issue filed by hand, by its title. A closed issue is ignored,
# so drift that comes back gets a new one.
#   - A pull request or a push opens a missing issue.
#   - A run on main refreshes the issue when the log changed. The body is
#     deterministic (no run link, no pull request), so an unchanged log is not
#     rewritten. A pull request never edits an issue.
#   - A run on main closes the issue once that kind passes. A pull request never
#     closes one: a branch that fixes the drift has not fixed main yet. A kind
#     that was not checked closes nothing, so a broken run cannot close an issue.
#
# After an issue is created or refreshed its stored body is read back and
# compared with what was sent; a mismatch is an annotation and fails this step
# (never the build). After creating an issue the open issues are listed again; if
# another run created the same one first, the later number is closed as a
# duplicate.
#
# Known limits, accepted for now:
#   - Open issues are listed 500 at a time; a marker past the first 500 is not seen.
#   - Two runs creating the same issue at the same moment are reconciled after
#     the fact, not prevented.
#   - A log is cut at 30000 bytes, GitHub's limit being 65536 for a body. A log
#     that carries a timestamp rewrites the issue on every run on main.
#
# Usage: ctxharness-file-issues.sh <state folder>
#   The folder holds, for each kind (scan, run), KIND.status (drift, pass or
#   unchecked) and KIND.log, as ctxharness-report.sh writes them.
# Env:   GITHUB_REPOSITORY  owner/name (required)
#        MODE               pr or main (default pr)
#        RUN_URL            link to the workflow run, used in a closing comment (optional)
#        DRY_RUN=1          report what would happen, change nothing

set -uo pipefail

STATE_DIR="${1:-}"
REPO="${GITHUB_REPOSITORY:-}"
MODE="${MODE:-pr}"
RUN_URL="${RUN_URL:-}"
DRY_RUN="${DRY_RUN:-0}"
MAX_LOG_BYTES=30000

if [ -z "$STATE_DIR" ] || [ -z "$REPO" ]; then
    echo "usage: GITHUB_REPOSITORY=owner/name MODE=pr|main ctxharness-file-issues.sh <state folder>" >&2
    exit 2
fi
case "$MODE" in
    pr | main) ;;
    *)
        echo "::error::MODE must be pr or main." >&2
        exit 2
        ;;
esac

BODY_FILE="$(mktemp)"
trap 'rm -f "$BODY_FILE"' EXIT

kinds="scan run"

title_of() {
    case "$1" in
        scan) echo "ctxharness scan: paths the agent docs name" ;;
        run) echo "ctxharness run: assertions in the config" ;;
    esac
}

what_of() {
    case "$1" in
        scan) echo "an agent doc names a path that does not exist" ;;
        run) echo "an assertion in \`.github/ctxharness.yml\` fails" ;;
    esac
}

marker_of() {
    printf '<!-- ctxharness-drift: %s -->' "$1"
}

status_of() {
    local f="$STATE_DIR/$1.status"
    if [ -f "$f" ]; then tr -d '[:space:]' <"$f"; else echo unchecked; fi
}

# Anything to do at all? A pull request acts only on drift; main also closes.
any=0
for kind in $kinds; do
    case "$(status_of "$kind")" in
        drift) any=1 ;;
        pass) [ "$MODE" = "main" ] && any=1 ;;
    esac
done
if [ "$any" -eq 0 ]; then
    echo "No ctxharness drift to file and nothing to close."
    exit 0
fi

if ! OPEN_ISSUES="$(gh issue list --repo "$REPO" --state open --limit 500 \
    --json number,title,body 2>/dev/null)"; then
    echo "::warning::Could not list the open issues; nothing filed or closed."
    exit 1
fi

# existing_for <marker> <title>: the lowest open issue number carrying either.
existing_for() {
    jq -r --arg m "$1" --arg t "$2" '
        [ .[] | select((.body // "" | contains($m)) or .title == $t) ]
        | sort_by(.number) | (.[0].number // empty)
    ' <<<"$OPEN_ISSUES"
}

run_link() {
    if [ -n "$RUN_URL" ]; then
        printf ' ([run](%s))' "$RUN_URL"
    fi
}

# render_body <kind>: the body of the issue, with no run link or pull request so
# that two runs over the same drift produce the same text. The log sits in a
# fenced block with its colour codes removed and any fence inside it defused.
render_body() {
    local kind="$1"
    {
        echo "## What"
        echo ""
        echo "[ctxharness](https://ctxharness.bruniaux.com) reports drift in the agent docs: $(what_of "$kind")."
        echo ""
        echo '```text'
        sed -E 's/\x1b\[[0-9;]*[a-zA-Z]//g; s/```/'"'''"'/g' "$STATE_DIR/$kind.log" 2>/dev/null | head -c "$MAX_LOG_BYTES"
        echo ""
        echo '```'
        echo ""
        echo "The check is advisory and never fails a build. Filed automatically; one open issue is kept per kind of finding. It is refreshed when the report on \`main\` changes and closed automatically once \`main\` no longer has the drift."
        echo ""
        echo "## Done when"
        echo ""
        echo "- \`ctxharness\` reports no $kind drift on \`main\`: see the agent docs job."
        echo ""
        marker_of "$kind"
        echo ""
    } >"$BODY_FILE"
}

status=0

# verify_body <number>: reads the issue back and checks that it holds what $BODY_FILE holds.
verify_body() {
    local number="$1" stored expected
    stored="$(gh issue view "$number" --repo "$REPO" --json body -q .body </dev/null 2>/dev/null | tr -d '\r')"
    expected="$(cat "$BODY_FILE")"
    if [ "$stored" != "$expected" ]; then
        echo "::warning::The body stored on #${number} does not match what was sent; check it by hand."
        status=1
    else
        echo "Checked #${number}: the stored body matches what was sent."
    fi
}

# set_type <number> <type>: the kind of an issue is its native type, not a label. An
# account that does not define the type keeps the issue, untyped.
set_type() {
    [ -n "$2" ] || return 0
    gh api -X PATCH "repos/$REPO/issues/$1" -f type="$2" </dev/null >/dev/null 2>&1 \
        || echo "::notice::Could not set the type $2 on #$1; the account may not define it."
}

# create_issue <title> <marker>: creates an issue from $BODY_FILE. The lowest
# number wins when another run filed the same finding at the same moment.
create_issue() {
    local title="$1" mark="$2" url number first labels=()
    [ -z "${ISSUE_LABEL:-}" ] || labels=(--label "$ISSUE_LABEL")
    if ! url="$(gh issue create --repo "$REPO" --title "$title" --body-file "$BODY_FILE" ${labels[@]+"${labels[@]}"} </dev/null)"; then
        echo "::warning::Could not file an issue: ${title}."
        status=1
        return
    fi
    number="${url##*/}"
    if ! [[ "$number" =~ ^[0-9]+$ ]]; then
        echo "::warning::Filed an issue but could not read its number."
        status=1
        return
    fi
    echo "Filed ${url}."
    set_type "$number" "${ISSUE_TYPE-Bug}"
    first="$(gh issue list --repo "$REPO" --state open --limit 500 \
        --json number,title,body </dev/null 2>/dev/null \
        | jq -r --arg m "$mark" '
            [ .[] | select(.body // "" | contains($m)) | .number ] | min // empty
        ' 2>/dev/null || true)"
    if [[ "$first" =~ ^[0-9]+$ ]] && [ "$first" -lt "$number" ]; then
        gh issue close "$number" --repo "$REPO" \
            --comment "Duplicate of #${first}, filed by a run that overlapped this one." \
            </dev/null || status=1
    else
        verify_body "$number"
    fi
}

for kind in $kinds; do
    kind_status="$(status_of "$kind")"
    title="$(title_of "$kind")"
    mark="$(marker_of "$kind")"
    existing="$(existing_for "$mark" "$title")"

    case "$kind_status" in
        drift)
            render_body "$kind"
            if [ -z "$existing" ]; then
                if [ "$DRY_RUN" = "1" ]; then
                    echo "would create: ${title}"
                else
                    create_issue "$title" "$mark"
                fi
            elif [ "$MODE" = "main" ]; then
                current="$(jq -r --argjson n "$existing" \
                    '.[] | select(.number == $n) | (.body // "") | gsub("\r"; "")' <<<"$OPEN_ISSUES")"
                if [ "$current" != "$(cat "$BODY_FILE")" ]; then
                    if [ "$DRY_RUN" = "1" ]; then
                        echo "would update #${existing} (${title})"
                    elif gh issue edit "$existing" --repo "$REPO" --body-file "$BODY_FILE" </dev/null; then
                        verify_body "$existing"
                    else
                        status=1
                    fi
                fi
            fi
            ;;
        pass)
            if [ "$MODE" = "main" ] && [ -n "$existing" ]; then
                if [ "$DRY_RUN" = "1" ]; then
                    echo "would close #${existing} (${title})"
                else
                    gh issue close "$existing" --repo "$REPO" \
                        --comment "ctxharness no longer reports drift for this on \`main\`$(run_link). Closing automatically; a new issue is filed if the drift comes back." \
                        </dev/null || status=1
                fi
            fi
            ;;
        *) ;;
    esac
done

exit "$status"
