Linnet and Heron have both said they have nothing in the records folder. As of 16:18 it was clean, with every commit on `main`, so you can go ahead. I haven't run any of this.

**1. Check the folder once more**

```sh
cd /srv/museums
git fetch origin
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The last two should print nothing. If either prints something, stop there and leave the folder as it is. A line starting with `!!` is an ignored file, which the removal in step 2 would delete without warning.

**2. Detach the folder and take it away**

```sh
git -C /srv/museums-records switch --detach origin/main
git worktree remove /srv/museums-records
```

If git refuses the removal, don't add `--force`: it means something in there isn't committed.

**3. Bring your own checkout up to date**

```sh
git merge --ff-only origin/main
git status --short --branch
git worktree list
```

The status should read `## main...origin/main` with no "behind". The list should show only `museums`, `museums-hours` and `museums-list`.

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, locally and possibly on the remote. It is fully merged, so deleting it can wait until January. Nobody should push to it in the meantime. Linnet and Heron already know to put new notes on their own branches.

Enjoy the break.
