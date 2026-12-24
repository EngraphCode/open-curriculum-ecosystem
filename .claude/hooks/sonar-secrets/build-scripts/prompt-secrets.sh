#!/usr/bin/env bash
# UserPromptSubmit hook: Scan prompt for secrets before sending
# Blocks the prompt if secrets are detected, and warns when the scan could not run

# The bash floor: the shellcheck gate holds it once and requires this guard first.
if ((BASH_VERSINFO[0] < 5 || (BASH_VERSINFO[0] == 5 && BASH_VERSINFO[1] < 2))); then
  echo "{\"decision\":\"block\",\"reason\":\"bash 5.2 or later is required, found ${BASH_VERSION}: install it (brew install bash on macOS, apt-get install bash on Debian 12 or Ubuntu 24.04 and later) and put it first on PATH, so the prompt can be scanned for secrets\"}"
  exit 0
fi

warn="$(dirname "${BASH_SOURCE[0]}")/../../_lib/warn-not-scanned.sh"

# Read JSON from stdin
stdin_data=$(cat)

# Extract prompt field. Prefer jq for correctness on multiline and escape-heavy
# values; fall back to the original sed if jq is unavailable.
if command -v jq &> /dev/null; then
  prompt=$(printf '%s' "$stdin_data" | jq -r '.prompt // empty')
else
  prompt=$(echo "$stdin_data" | sed -n 's/.*"prompt"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -1)
fi

if [[ -z "$prompt" ]]; then
  exit 0
fi

session_id=$(echo "$stdin_data" | sed -n 's/.*"session_id"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -1)

if ! command -v sonar &> /dev/null; then
  "$warn" UserPromptSubmit prompt missing "$session_id"
  exit 0
fi

# Create temporary file with prompt content (stdin is already occupied by hook input)
temp_file=$(mktemp -t 'sonarqube-cli-hook.XXXXXX')
trap 'rm -f "$temp_file"' EXIT

echo -n "$prompt" > "$temp_file"

# Scan prompt for secrets (using file instead of stdin pipe)
sonar analyze secrets "$temp_file" > /dev/null 2>&1
exit_code=$?

if [[ $exit_code -eq 51 ]]; then
  # Secrets found - block prompt
  reason="Sonar detected secrets in prompt"
  echo "{\"decision\":\"block\",\"reason\":\"$reason\"}"
  exit 0
fi

if [[ $exit_code -ne 0 ]]; then
  "$warn" UserPromptSubmit prompt "$exit_code" "$session_id"
fi

exit 0
