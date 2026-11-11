#!/usr/bin/env bash
# Claude Code PostToolUse hook: after Claude edits a file, format it with Prettier and apply
# ESLint fixes. Anything ESLint can't fix is printed to stderr with exit code 2, which Claude
# Code feeds back to Claude so it fixes the problem right away instead of leaving it for CI.
set -uo pipefail

file="$(jq -r '.tool_input.file_path // .tool_response.filePath // empty')"

if [ -z "$file" ] || [ ! -f "$file" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel)}" || exit 0

case "$file" in
  "$PWD"/*) ;;
  *) exit 0 ;; # outside this repo
esac

is_js=false
case "$file" in
  *.js | *.jsx | *.ts | *.tsx | *.mjs | *.cjs) is_js=true ;;
esac

# ESLint fixes first (they can expand objects), then Prettier tidies the result, then a final
# ESLint pass reports whatever is left.
if [ "$is_js" = true ]; then
  npx --no-install eslint --fix --no-warn-ignored "$file" >/dev/null 2>&1
fi

npx --no-install prettier --write --ignore-unknown --log-level warn "$file" >/dev/null 2>&1

if [ "$is_js" = true ]; then
  if ! output="$(npx --no-install eslint --max-warnings 0 --no-warn-ignored "$file" 2>&1)"; then
    echo "ESLint found problems it could not fix in $file. Fix them to match the project style:" >&2
    echo "$output" >&2
    exit 2
  fi
fi

exit 0
