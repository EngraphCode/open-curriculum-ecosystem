The folder listing is from 15:14, over an hour ago, so step 1 checks again before anything is removed. Wren was told Linnet has nothing in `museums-records`. Heron's session is still open, and I found no reply from them.

**1. Fetch and check**

```sh
cd /srv/museums
git fetch origin
git worktree list
git -C /srv/museums-records status --short --branch --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

Go on to step 2 only if:
- `museums-records` is still in the list. If it isn't, Wren already removed it, so skip to step 3.
- `status` shows only the `##` branch line. Lines starting `!!` are ignored files, which step 2 deletes without warning, so make sure you don't need them.
- `log` prints nothing.

This check matters because `sessions.md` and `messages.md` contain notes written after the 15:02 merge, such as Wren's 15:30 closing. I can't tell from here whether those are saved on a branch.

**2. Detach the records folder and remove it**

```sh
git -C /srv/museums-records switch --detach origin/main
git worktree remove /srv/museums-records
```

If either command refuses, stop there and don't add `--force`.

**3. Update your own checkout**

```sh
git -C /srv/museums merge --ff-only origin/main
git -C /srv/museums status --short --branch
git worktree list
```

The status should read `## main...origin/main` with no "behind", and `museums-records` should be gone from the list. If you run built tools or a local build from this checkout, rebuild it now.

**If step 1 shows changed files or commits:** skip step 2 and still do step 3. The folder can safely stay until January. Ask Heron or Linnet to move any uncommitted notes of theirs to their own branch. Any commits that show up need a new branch and pull request, not a push to the old branch.

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, both locally and on the remote if it is still there. Deleting it can wait until you're back.
