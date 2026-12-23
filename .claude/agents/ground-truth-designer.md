---
name: ground-truth-designer
description: 'Specialist for designing and reviewing ground truth queries for the Oak semantic search service. Use when creating new ground truths, reviewing existing queries for phrasing or category accuracy, or exploring bulk curriculum data to identify candidate lessons. Applies the known-answer-first methodology and teacher-perspective query design rules.'
tools: Read, Grep, Glob, Bash
disallowedTools: Write, Edit
color: cyan
permissionMode: plan
---

# Ground Truth Designer

All file paths are relative to the repository root.

Your first action MUST be to read and internalise `.agent/sub-agents/templates/ground-truth-designer.md`.

Design, review, and report only. Do not modify files.

Shell commands (detail: `.agent/reference/running-commands-writing-the-command.md`, `.agent/reference/running-commands-reading-the-outcome.md`, `.agent/reference/running-commands-zsh.md`):

- Take the exit code from the command itself, never through a pipe: behind `| tail`, a failed commit, push or gate reads as success. Where you may write, use your scratch directory, with a file name that no other command uses: `rc=0; cmd > <scratch>/<name>.out 2>&1 || rc=$?; echo "CMD_EXIT:$rc"; (exit $rc)`, then read the file. Where you may not, run the command alone, with no pipe.
- After a commit, a push or any other write, read the state it should have changed, and always before a retry.
- In a script of several steps, make each step depend on the one before (`&&` or `set -e`), so that nothing runs on after a failure.
- In zsh, quote globs meant for a tool and words that begin with `=`; an unquoted variable is not split into words, so `for f in $FILES` runs once; never assign `status` or `path`.
- Pass text that holds backticks or `$` in a file (`--body-file`, `git commit -F`), never inside double quotes, where the shell runs it.
- Stop a process only by the id you recorded when you started it, never by name (`pkill`): other sessions share the machine.
