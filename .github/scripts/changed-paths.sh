#!/usr/bin/env bash
#
# changed-paths.sh
#
# Writes the path categories of the diff against a base commit to $GITHUB_OUTPUT, so a workflow can gate its jobs on what the change can
# affect without using a workflow-level `paths` filter (which would leave a required check unreported). The categories are `docs`, `code`,
# `rust`, `pkl`, `workflows`, `skills`, `deps`, `release` and `scripts`; the repository-specific outputs `package`, `features`, `baseline`,
# `binary`, `consumer`, `not_doing`, `cli_reference` and `mutation` follow this repository's own `ci.yml`.
#
# A change to the pipeline itself (.github/workflows, .github/scripts or .github/actions) turns every output on, so the pipeline proves itself. A
# documentation-only change sets `docs` and leaves every other category false.
#
# Usage: changed-paths.sh <base-sha>
# Base: the pull request's base or a push's `before`; empty or all zeros (a new branch or a scheduled run) means every tracked file.
# Runs in the repository root, which must be a full clone (`fetch-depth: 0`).

set -euo pipefail

base="${1:-}"
if [ -z "$base" ] || [ "$base" = 0000000000000000000000000000000000000000 ]; then
  files="$(git ls-files)"
else
  files="$(git diff --name-only "$base"...HEAD)"
fi

has() { printf '%s\n' "$files" | grep -Eq "$1"; }
emit() { echo "$1=$(has "$2" && echo true || echo false)" >> "$GITHUB_OUTPUT"; }
emit_if() { echo "$1=$2" >> "$GITHUB_OUTPUT"; }

if [ -z "$files" ]; then
  for name in docs code rust pkl workflows skills deps release scripts package features baseline binary consumer not_doing cli_reference mutation; do
    emit_if "$name" false
  done
  exit 0
fi

# The pipeline itself can affect every job, so run them all and let the pipeline prove itself.
if has '^(\.github/(workflows|scripts|actions))/'; then
  for name in docs code rust pkl workflows skills deps release scripts package features baseline binary consumer not_doing cli_reference mutation; do
    emit_if "$name" true
  done
  exit 0
fi

# Documentation: Markdown anywhere and the files that only describe the project (licence, changelog, code of conduct, contributing).
docs_re='^(docs/|.*\.md$|\.rumdl\.toml$|\.markdownlint[^/]*$|LICENSE([.]|$)|CHANGELOG([.]|$)|CODE_OF_CONDUCT([.]|$)|CONTRIBUTING([.]|$))'
emit docs "$docs_re"

# Code: anything that is not documentation. This is the gate for a tool that scans source and must skip a documentation-only change.
if printf '%s\n' "$files" | grep -Evq "$docs_re"; then
  emit_if code true
else
  emit_if code false
fi

emit rust '^(crates/|src/|tests/|benches/|examples/|Cargo\.toml$|Cargo\.lock$|.*\.rs$|rust-toolchain\.toml$|\.cargo/|deny\.toml$|\.github/deny\.toml$|build\.rs$)'
emit pkl '^(pkl/|presets/|scaffold\.pkl$|.*\.pkl$|contract\.schema\.json$)'
emit workflows '^(\.github/|action\.yml$|\.plumber\.yaml$|\.github/plumber\.yaml$)'
emit skills '^(skills/|\.agents/|\.claude/|\.opencode/|\.agnix\.toml$|AGENTS\.md$|CLAUDE\.md$)'
emit deps '^(Cargo\.(toml|lock)$|deny\.toml$|\.github/deny\.toml$|\.mise\.toml$|mise\.toml$|mise\.lock$|mise\..*\.toml$|rust-toolchain\.toml$|\.cargo/|dist-workspace\.toml$|package(-lock)?\.json$|pnpm-lock\.yaml$|yarn\.lock$|bun\.lockb?$|go\.(mod|sum)$|pyproject\.toml$|requirements.*\.txt$|Pipfile(\.lock)?$|poetry\.lock$|uv\.lock$|Gemfile(\.lock)?$|\.github/dependabot\.yml$|\.github/renovate\.json5$)'
emit release '^(CHANGELOG\.md$|Cargo\.toml$|Cargo\.lock$|dist-workspace\.toml$|release-please-config\.json$|\.release-please-manifest\.json$|\.github/release-please-(config|manifest)\.json$|pkl/PklProject(\.pkl)?$|\.github/workflows/release.*|\.github/scripts/(tag-release|publish-release)\.sh$)'
emit scripts '^(\.github/scripts/|.*\.sh$|Makefile$|justfile$|mise\.toml$|\.mise\.toml$)'

# This repository's own gates (ci.yml).
emit package '^(pkl/|presets/|scaffold\.pkl$|crates/scaffold-package-tests/fixtures/)'
emit features '^(crates/|features/|pkl/|scaffold\.pkl$|presets/|Cargo\.(toml|lock)$)'
emit baseline '^(pkl/|presets/|scaffold\.pkl$|crates/scaffold-(cli|core|release)/|crates/scaffold-package-tests/fixtures/|Cargo\.(toml|lock)$)'
emit binary '^(crates/|Cargo\.(toml|lock)$|dist-workspace\.toml$|rust-toolchain\.toml$|\.cargo/)'
emit consumer '^(pkl/|crates/scaffold-core/src/|crates/scaffold-cli/src/)'
emit not_doing '^(docs/not-doing\.(md|yaml)$|crates/scaffold-release/|\.github/scripts/check-not-doing\.sh$)'
emit cli_reference '^(crates/scaffold-cli/|crates/scaffold-release/|docs/(cli|release)-reference\.md$|\.github/scripts/check-cli-reference\.sh$|pkl/Tools\.pkl$|Cargo\.(toml|lock)$|mise\.toml$)'
emit mutation '^(crates/scaffold-(core|cli|release)/src/|\.cargo/mutants\.toml$)'
