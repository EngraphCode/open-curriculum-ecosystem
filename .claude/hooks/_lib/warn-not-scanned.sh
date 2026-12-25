#!/usr/bin/env sh
# Say that a secrets-scan hook did not scan, to the person (systemMessage) and
# to the agent (additionalContext). It carries no decision, so the read or the
# prompt goes on.
#
# Usage: warn-not-scanned.sh <hook event> <file|prompt> <missing|unread|sonar exit code> <session id>
#
# "missing" (no sonar on PATH) is said once a session: an empty file in
# .claude/logs, named from the session id, remembers it. "unread" (jq is missing,
# or could not read the hook input) and a sonar exit code are said each time.

set -u
export LC_ALL=C

event="$1"
subject="$2"
outcome="$3"
session_id="$4"

if [ "$outcome" = missing ]; then
  case "$session_id" in
    # Not a plain id: it names no file, so the warning comes each time.
    '' | *[!A-Za-z0-9_-]*) ;;
    *)
      log_dir="${CLAUDE_PROJECT_DIR:-$PWD}/.claude/logs"
      marker="${log_dir}/secret-scan-missing-${session_id}"
      # noclobber makes the file only if it is absent, so of two hooks at once one warns.
      if ! (mkdir -p "$log_dir" && set -C && : > "$marker") 2> /dev/null && [ -f "$marker" ]; then
        exit 0
      fi
      ;;
  esac
  message="Secret scan is off: sonar is not on PATH, so files and prompts in this session are not scanned for secrets. Look for secrets yourself. To mend it, install sonarqube-cli or put sonar on PATH."
elif [ "$outcome" = unread ]; then
  message="Secret scan incomplete (jq is missing, or could not read the hook input): this ${subject} was not fully scanned for secrets. Look for secrets yourself. To mend it, install jq or put it on PATH."
else
  message="Secret scan failed (sonar exit code ${outcome}): this ${subject} was not scanned for secrets. Look for secrets yourself. To see the cause, run: sonar analyze secrets README.md"
fi

# Every part is this file's own text or its caller's fixed words, so nothing needs JSON escaping.
printf '{"systemMessage":"%s","hookSpecificOutput":{"hookEventName":"%s","additionalContext":"%s"}}\n' \
  "$message" "$event" "$message"
