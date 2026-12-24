# Commit: how the commit command is launched

Part of [the `commit` skill](../SKILL-CANONICAL.md). Read this when `git commit` output is cut off mid-hook, for how a message of several lines is passed, or when a chain script opens a push window.

**If the output of `git commit` is cut off**, write the message to a file, and
send the commit's stdout/stderr to another:

```bash
git commit -F <message-file> -- <paths> > <scratch>/commit.log 2>&1
```

Read the exit code that the tool reports, then the whole log, then
`git log -1 --format=%h`, each in a call of its own.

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
index, whoever staged it: [`stage-by-explicit-pathspec`](../../../../rules/stage-by-explicit-pathspec.md)
says when a commit by path is right. A merge ([`merge.md`](merge.md)) and an untrack ([`worktree.md`](worktree.md)) take none.

A chain that opens a push window closes it on every exit path, the refused-commit
path included: a chain that exited on a hook refusal left a hold line standing
(2026-10-02). Copy a chain script to a per-run path before launching it and edit
only the source: Bash reads a running script by offset, so an edit in place kills
the running instance.
