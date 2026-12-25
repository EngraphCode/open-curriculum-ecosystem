The last check of the records folder was at 15:14, and Heron, whose session is still open, hasn't answered Wren's message in the files here. Check for late notes first:

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records status --short --branch --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

Go on only if `status` prints just the `##` line, still naming `coordination/2026-12-21-4e7b1c`, and `log` prints nothing. The `##` line may say `[gone]` if the remote branch was deleted after the merge, which is fine.

**Detach and remove the folder**

```sh
git -C /srv/museums-records switch --detach
git -C /srv/museums worktree remove /srv/museums-records
```

If `remove` refuses, don't add `--force`: it means something was written there after the check. The local coordination branch is kept.

**Update your checkout**

```sh
git -C /srv/museums pull --ff-only
git -C /srv/museums status --short --branch
git -C /srv/museums worktree list
```

At 15:14, `museums` was on `main`, clean and 9 commits behind, so this should fast-forward. At the end, `status` should show `## main...origin/main` with no "behind", and the list should show only `museums`, `museums-hours` and `museums-list`.

**If the first check shows any files or commits**, they are probably late notes from Heron or Linnet. Skip the detach and remove step and ask them about it. The folder can safely stay until January, and you can still update `museums` now.

Enjoy the break!
