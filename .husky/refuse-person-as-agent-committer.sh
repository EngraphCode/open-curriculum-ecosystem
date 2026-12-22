#!/usr/bin/env sh

# Shared committer guard (.agent/rules/bot-identity-on-third-party-systems.md):
# the agent is a commit's committer, under the bot's name, and the person is its
# author. It refuses a commit made in an agent's shell whose committer is not a
# bot, in a clone whose primary checkout names a bot in .github/merge-bot.json.
# An agent's shell is known by CLAUDE_CODE_CHILD_SESSION, which Claude Code sets
# for its tool, hook and status line commands, or by CODEX_THREAD_ID, which Codex
# sets. CLAUDECODE is not read: an editor's own terminal has it too, and a person
# types there. A commit from a person's own shell passes unread. The author is
# not checked. prepare-commit-msg sources it, which git runs for commits, merges
# and sequencer commits alike, and applypatch-msg does for git am.
if [ -n "${CLAUDE_CODE_CHILD_SESSION:-}${CODEX_THREAD_ID:-}" ] \
  && [ -f "$(git rev-parse --path-format=absolute --git-common-dir)/../.github/merge-bot.json" ]; then
  case "$(git var GIT_COMMITTER_IDENT)" in
    *'[bot] <'*) ;;
    *)
      echo "❌ Refusing to commit: an agent's commit names the bot as committer. Set GIT_COMMITTER_NAME and GIT_COMMITTER_EMAIL to the bot's, and GIT_AUTHOR_NAME and GIT_AUTHOR_EMAIL to the person's: on Claude Code in the env of the clone's .claude/settings.local.json, on Codex under [shell_environment_policy.set] in ~/.codex/config.toml."
      exit 1
      ;;
  esac
fi
