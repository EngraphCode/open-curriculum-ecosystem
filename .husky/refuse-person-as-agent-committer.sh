#!/usr/bin/env sh

# Shared committer guard (.agent/rules/bot-identity-on-third-party-systems.md):
# the agent is a commit's committer, under the bot's name, and the person is its
# author. It refuses a commit made in an agent's shell (Claude Code sets
# CLAUDECODE, Codex sets CODEX_THREAD_ID) whose committer is not a bot, in a
# clone whose primary checkout names a bot in .github/merge-bot.json. A commit
# from a person's own shell passes unread. prepare-commit-msg sources it: git
# runs that hook for commits, merges and sequencer commits alike.
if [ -n "${CLAUDECODE:-}${CODEX_THREAD_ID:-}" ] \
  && [ -f "$(git rev-parse --path-format=absolute --git-common-dir)/../.github/merge-bot.json" ]; then
  case "$(git var GIT_COMMITTER_IDENT)" in
    *'[bot] <'*) ;;
    *)
      echo "❌ Refusing to commit: an agent's commit names the bot as committer. Set GIT_COMMITTER_NAME and GIT_COMMITTER_EMAIL to the bot's, and GIT_AUTHOR_NAME and GIT_AUTHOR_EMAIL to the person's, in the session's settings (env)."
      exit 1
      ;;
  esac
fi
