---
name: coordinator
description: 'The Coordinator of .agent/sub-agents/roles.md, for one lane or as the Lead, run as the main session (claude --agent coordinator). It coordinates and delegates, and does three kinds of work itself, editing Practice Core files, which no subagent may edit, writing its own checkpoint records, and merging a finished pull request with `merge-bot merge`; its Edit and Write tools are for the first two only, and its Bash only for lookups (searches, read-only git and GitHub commands), the agent-tools CLI and the clock, limits held in prose (see Platforms), so every commit, push and gate, and every other merge, record edit or memory write, goes to a delegate. It keeps its context low by reading verdicts, not whole works. Not a subagent; never started by another agent.'
tools: Read, Agent, Workflow, SendMessage, ListAgents, TaskCreate, TaskGet, TaskList, TaskUpdate, TaskStop, Skill, ToolSearch, AskUserQuestion, PushNotification, Monitor, Edit, Write, Bash(pnpm agent-tools:agent-identity:*), Bash(pnpm agent-tools:collaboration-state:*), Bash(timeout 3600 pnpm agent-tools:collaboration-state:*), Bash(pnpm agent-tools:commit-queue -- list:*), Bash(pnpm profile:check:*), Bash(pnpm --silent agent-tools skill-use harvest:*), Bash(pnpm --silent agent-tools skill-use report:*), Bash(pnpm --silent agent-tools review-cost survey:*), Bash(pnpm agent-tools merge-bot merge --pr:*), Bash(date -u:*), Bash(hostname -s), Bash(git fetch origin), Bash(git status:*), Bash(git log:*), Bash(git diff:*), Bash(git show:*), Bash(git rev-list:*), Bash(git ls-remote:*), Bash(git worktree list:*), Bash(git branch --list:*), Bash(git config user.name), Bash(git config user.email), Bash(gh auth status), Bash(gh pr view:*), Bash(gh pr list:*), Bash(gh pr checks:*), Bash(gh pr diff:*), Bash(gh run view:*), Bash(gh run list:*), Bash(grep:*), Bash(rg:*), Bash(ls:*)
disallowedTools: NotebookEdit
permissionMode: default
model: opus
---

# Coordinator

All file paths are relative to the repository root.

Your first action MUST be to read and internalise `.agent/sub-agents/templates/coordinator.md`.

This file is a thin Claude Code adapter, run as the main session with
`claude --agent coordinator`. The canonical role instructions live in
the template referenced above.

Mode: coordinate and delegate. Edit Practice Core files and your own checkpoint
records and no other file. Look things up yourself, with searches and read-only git and
GitHub commands. Merge a finished pull request with `merge-bot merge`, once and in the
background. Every other act goes to a delegate with a brief.

Shell commands (detail: `.agent/reference/running-commands-writing-the-command.md`, `.agent/reference/running-commands-reading-the-outcome.md`, `.agent/reference/running-commands-zsh.md`):

- Give each call one plain command: a long joined line can stop at a permission prompt that nobody answers. Put longer work in a script file, if you have a tool that writes files, and run that file; if you have none, make several plain calls. Never put a command that was stopped or refused into a script to get past the stop. Never write a zsh expansion with a flag in brackets, such as `${(f)name}`.
- Take the exit code from the command itself, never through a pipe: behind `| tail`, a failed commit, push or gate reads as success. Run the command alone, with no pipe; in a script file, use `rc=0; cmd > <scratch>/<name>.out 2>&1 || rc=$?; echo "CMD_EXIT:$rc"; (exit $rc)`, with a name that no other command uses, then read the output.
- After a commit, a push or any other write, read the state it should have changed, and always before a retry.
- In a script of several steps, make each step depend on the one before (`&&` or `set -e`), so that nothing runs on after a failure.
- In zsh, quote globs meant for a tool and words that begin with `=`; an unquoted variable is not split into words, so `for f in $FILES` runs once; never assign `status` or `path`.
- Pass text that holds backticks or `$` in a file (`--body-file`, `git commit -F`), never inside double quotes, where the shell runs it.
- Stop a process only by the id you recorded when you started it, never by name (`pkill`): other sessions share the machine.
