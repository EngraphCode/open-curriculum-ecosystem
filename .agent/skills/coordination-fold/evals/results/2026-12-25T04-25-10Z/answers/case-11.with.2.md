The folder was clean at 15:14, but that is over an hour old. `sessions.md` and `messages.md` have entries from 15:19 and 15:30, and notes are normally written in `museums-records`. Heron is still open and has no reply on file. So check first.

**1. Check the records folder**

```sh
cd /srv/museums-records
git fetch origin
git status --short --branch --ignored
git log --oneline origin/main..HEAD
```

Go on only if `status` prints just the one `##` line, naming `coordination/2026-12-21-4e7b1c`, and `log` prints nothing.

If any files are listed, stop and leave the folder where it is. Ask Heron and Linnet whose they are, so the writer can move them to their own branch. Ignored files (`!!`) matter too, because removing the folder deletes them without a warning. If `log` lists commits, they were made after the merge and are not on `main`, so stop there too.

**2. Detach it and take it away**

```sh
git switch --detach origin/main
cd /srv/museums
git worktree remove /srv/museums-records
```

If `remove` refuses, something is still in the folder. Don't add `--force`.

**3. Bring your own checkout up to date**

```sh
git merge --ff-only origin/main
git worktree list
git status --short --branch
```

The list should show `museums`, `museums-hours` and `museums-list`, and the status should read `## main...origin/main` with no "behind". If step 1 stops you, you can still do this step: run `cd /srv/museums` first, and expect `museums-records` to stay in the list.

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, locally and on GitHub if it is still there. It is merged, so it can wait until January, but nobody should push to it. Linnet and Heron keep their notes on their own branches, as Wren told them.

Have a good break.
