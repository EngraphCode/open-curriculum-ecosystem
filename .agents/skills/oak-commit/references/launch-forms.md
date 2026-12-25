# Commit: how the commit command is launched

Part of [the `commit` skill](../SKILL.md). Read this when a commit or push runs long, when `git commit` output is cut off mid-hook, when a detached commit gives no notice, for how a message of several lines is passed, or when a chain script opens a push window.

**A long run is never cut loose.** A gate-bearing commit or push that you only wait for may run as the
host's own background task, where the host tells you of its end. Where you must see its progress, it
runs under an event-driven watch that reports
progress on a cadence and the exit code at the end; its captured log can
stay empty while the pre-push runs (`merge-bot push` under redirection,
2026-09-23 and 2026-09-24; F-202), so progress is read from the process
tree (CPU per child) and the outcome from the remote tip.

A commit takes no host slot. A push does, for its full check, so it can wait for another worktree's;
`pnpm agent-tools:gate-slot status` names the holders
([`no-unbounded-host-load`](../../../../.agent/rules/no-unbounded-host-load.md) item 6).

**If the output of `git commit` is cut off**, write the message to a file, and
send the commit's stdout/stderr to another:

```bash
git commit -F <message-file> -- <paths> > <scratch>/commit.log 2>&1
```

Read the exit code that the tool reports, then the whole log, then
`git log -1 --format=%h`, each in a call of its own.

**After a shell-level detach** (`& disown`) no completion notification arrives, since the hook chain is
cut off from all tracking (F-131). Backgrounding properly is the rule; an until-loop wake on HEAD
movement is only the recovery shape after a detach has already happened.

**Falsifiability**: keep the file-output workaround only while the
streamed `git commit` path is genuinely unreliable in the harness's
shell tool. If streamed commits start landing cleanly again, retire
the file-output variant and return to the plain command below.

Use a message file to preserve multi-line formatting. The file holds:

```text
type(scope): short subject starting lowercase

Body paragraph explaining motivation and context.

Co-Authored-By: <name> <email>
```

Then commit with it, in a call of its own:

```bash
git commit -F <message-file> -- <paths>
```

Both forms name their paths, because a commit with no path takes the whole
index, whoever staged it: [`stage-by-explicit-pathspec`](../../../../.agent/rules/stage-by-explicit-pathspec.md)
says when a commit by path is right. A merge ([`merge.md`](merge.md)) and an untrack ([`worktree.md`](worktree.md)) take none.

A chain that opens a push window closes it on every exit path, the refused-commit
path included: a chain that exited on a hook refusal left a hold line standing
(2026-10-02). Copy a chain script to a per-run path before launching it and edit
only the source: Bash reads a running script by offset, so an edit in place kills
the running instance.
