Nothing blocks this. Linnet and Heron have both answered that they have nothing in `museums-records`, and Wren has closed. The 16:18 listing shows the folder clean, with every commit already on `main`.

**1. Check that nothing has changed since 16:18**

```sh
git -C /srv/museums-records fetch origin "main:refs/remotes/origin/main"
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The last two should print nothing. If `status` shows a file, or `log` shows a commit, stop there and leave the folder in place. A line starting with `!!` is an ignored file, which step 2 would delete without warning, so continue only if you don't need it.

**2. Detach the folder and take it away**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
```

Don't add `--force` if the removal refuses: that means there is something uncommitted in the folder.

**3. Bring your own checkout up to date**

```sh
git -C /srv/museums merge --ff-only origin/main
```

**4. Confirm**

```sh
git -C /srv/museums worktree list
git -C /srv/museums status --short --branch
```

`museums-records` should be gone from the list, with `museums-hours` and `museums-list` still there. The status should read `## main...origin/main` with no "behind".

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, locally and possibly on the remote. It is merged and can wait until January, but nobody should push to it again. Linnet and Heron already know to put new notes on their own branches.

Have a good break.
