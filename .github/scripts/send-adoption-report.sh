#!/usr/bin/env bash
# Builds this repository's adoption report and, with --send, posts it to pantheon-org/pantheon-scaffold.
#
#   send-adoption-report.sh --print   print the report (JSON) and send nothing
#   send-adoption-report.sh --send    post the report in $REPORT_FILE to the verifier at $ADOPTION_ENDPOINT, with this
#                                     job's GitHub OIDC token (audience $ADOPTION_AUDIENCE) as the bearer; no secret
#
# The report holds only: the package and runner version, the ecosystem, the option values that are plain text,
# numbers or booleans, the Builtins present (loaded), those that render a file, and left out, the Preset file names, the count of drifted files and
# whether `check` passes. No file contents, secrets, commits or authors. Rendered by pantheon-scaffold from
# options.telemetry; the schema is docs/adoption-report.schema.json in pantheon-org/pantheon-scaffold.
#
# Environment: GITHUB_REPOSITORY (owner/name), BUILTINS (the Builtins the render did not leave out, separated
# by spaces), SCAFFOLD_MANIFEST (the manifest, default .scaffold/manifest.json, or .pkl-gen/manifest.json where an older render left it, which names the Builtin behind each file), PANTHEON_SCAFFOLD (the runner, default pantheon-scaffold), SCAFFOLD_PKL (default: the config the runner finds in the repository).

set -euo pipefail

mode="${1:-}"

if [ "$mode" = "--send" ]; then
  report="${REPORT_FILE:?REPORT_FILE names the report to send}"
  endpoint="${ADOPTION_ENDPOINT:?ADOPTION_ENDPOINT is the address of the verifier}"
  audience="${ADOPTION_AUDIENCE:?ADOPTION_AUDIENCE is the audience the verifier expects}"
  [ -s "$report" ] || { echo "error: $report is empty, so there is nothing to send" >&2; exit 1; }
  # The job proves which repository it runs in with GitHub's OIDC token. There is no secret to set: the job needs `id-token: write`.
  request_url="${ACTIONS_ID_TOKEN_REQUEST_URL:-}"
  request_token="${ACTIONS_ID_TOKEN_REQUEST_TOKEN:-}"
  if [ -z "$request_url" ] || [ -z "$request_token" ]; then
    echo "error: the job cannot request an OIDC token; give it 'permissions: id-token: write'" >&2
    exit 1
  fi
  token=$(curl --fail-with-body -sS -H "Authorization: bearer $request_token" "${request_url}&audience=${audience}" | jq -r '.value // empty')
  [ -n "$token" ] || { echo "error: GitHub returned no OIDC token" >&2; exit 1; }
  echo "::add-mask::$token"
  curl --fail-with-body -sS -X POST "$endpoint" \
    -H "Authorization: Bearer $token" -H "Content-Type: application/json" --data-binary "@$report" >/dev/null
  echo "report sent to $endpoint"
  exit 0
fi

if [ "$mode" != "--print" ]; then
  echo "usage: send-adoption-report.sh --print | --send" >&2
  exit 2
fi

runner="${PANTHEON_SCAFFOLD:-pantheon-scaffold}"
pkl="${SCAFFOLD_PKL:-}"
repository="${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is owner/name}"

manifest="${SCAFFOLD_MANIFEST:-}"
if [ -z "$manifest" ]; then
	for candidate in .scaffold/manifest.json .pkl-gen/manifest.json; do
		if [ -f "$candidate" ]; then
			manifest="$candidate"
			break
		fi
	done
fi
[ -n "$manifest" ] && [ -f "$manifest" ] || manifest=/dev/null
doctor=$("$runner" doctor ${pkl:+"$pkl"} --json)
set +e
check_output=$("$runner" check ${pkl:+"$pkl"} 2>&1 >/dev/null)
check_status=$?
set -e
drifted=0
if [ "$check_status" -ne 0 ]; then
  drifted=$(printf '%s\n' "$check_output" | sed -n 's/^drift in \([0-9][0-9]*\) of .*/\1/p' | head -n 1)
  drifted=${drifted:-0}
fi

jq -n \
  --argjson doctor "$doctor" \
  --arg repository "$repository" \
  --arg builtins "${BUILTINS:-}" \
  --slurpfile manifest "$manifest" \
  --argjson drifted "$drifted" \
  --argjson passes "$([ "$check_status" -eq 0 ] && echo true || echo false)" '
  def text: type == "string" and length > 0 and length <= 200;
  ($doctor.leftOut // []) as $left
  # The Builtins that own at least one file the render wrote, read from the manifest. A manifest written before the package recorded
  # the Builtin behind each file has none, and the field is left out rather than reported as an empty list.
  | ([($manifest[0].files // {}) | to_entries[] | select(.value.class != "external") | (.value.builtins // [])[]] | unique) as $owners
  | (if $owners == [] then null else ($owners - ($left | map(.name)) | .[:100]) end) as $rendered
  | {
      schema_version: 1,
      repository: $repository,
      package_version: (if ($doctor.packageVersion // "") == "" then "local" else $doctor.packageVersion end),
      runner_version: ($doctor.runner // "unknown"),
      ecosystem: ($doctor.options.ecosystem // "unknown"),
      options: (($doctor.options // {}) | to_entries
        | map(select((.value | type) == "boolean" or (.value | type) == "number" or (.value | text)))
        | .[:100] | from_entries),
      builtins_present: (($builtins | split(" ") | map(select(length > 0))) - ($left | map(.name)) | .[:100]),
      builtins_rendered: $rendered,
      builtins_left_out: ($left | map({name: .name, reason: .reason}) | .[:100]),
      presets: (($doctor.presets // []) | map(select(text)) | .[:100]),
      drifted_files: $drifted,
      tools: [],
      check_passes: $passes
    }
  | if .builtins_rendered == null then del(.builtins_rendered) else . end'
