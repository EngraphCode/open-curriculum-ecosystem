#!/usr/bin/env bash
# PreToolUse hook: Scan files before reading to prevent secret leakage
# Blocks file reads if secrets are detected, and warns when the scan could not run

# The bash floor: the shellcheck gate holds it once and requires this guard first.
if ((BASH_VERSINFO[0] < 5 || (BASH_VERSINFO[0] == 5 && BASH_VERSINFO[1] < 2))); then
  echo "{\"hookSpecificOutput\":{\"hookEventName\":\"PreToolUse\",\"permissionDecision\":\"deny\",\"permissionDecisionReason\":\"bash 5.2 or later is required, found ${BASH_VERSION}: install it (brew install bash on macOS, apt-get install bash on Debian 12 or Ubuntu 24.04 and later) and put it first on PATH, so the file can be scanned for secrets\"}}"
  exit 0
fi

warn="$(dirname "${BASH_SOURCE[0]}")/../../_lib/warn-not-scanned.sh"

# Read JSON from stdin. sed extracts the plain fields (compact or pretty-printed JSON).
stdin_data=$(cat)
tool_name=$(echo "$stdin_data" | sed -n 's/.*"tool_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -1)

if [[ "$tool_name" != "Read" ]]; then
  exit 0
fi

session_id=$(echo "$stdin_data" | sed -n 's/.*"session_id"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -1)

# jq decodes the path. Where jq fails, sed takes only a path with nothing to decode.
if ! file_path=$(printf '%s' "$stdin_data" | jq -r '.tool_input.file_path // empty' 2> /dev/null); then
  file_path=$(echo "$stdin_data" | sed -n 's/.*"file_path"[[:space:]]*:[[:space:]]*"\([^"\]*\)".*/\1/p' | head -1)
  if [[ -z "$file_path" ]]; then
    "$warn" PreToolUse file unread "$session_id"
    exit 0
  fi
fi

if [[ -z "$file_path" ]] || [[ ! -f "$file_path" ]]; then
  exit 0
fi

if ! command -v sonar &> /dev/null; then
  "$warn" PreToolUse file missing "$session_id"
  exit 0
fi

# Scan file for secrets
sonar analyze secrets "$file_path" > /dev/null 2>&1
exit_code=$?

if [[ $exit_code -eq 51 ]]; then
  # Secrets found - deny file read
  # Fixed text: a decoded path could break JSON made by hand.
  reason="Sonar detected secrets in the file this Read names"
  echo "{\"hookSpecificOutput\":{\"hookEventName\":\"PreToolUse\",\"permissionDecision\":\"deny\",\"permissionDecisionReason\":\"$reason\"}}"
  exit 0
fi

if [[ $exit_code -ne 0 ]]; then
  "$warn" PreToolUse file "$exit_code" "$session_id"
fi

exit 0
