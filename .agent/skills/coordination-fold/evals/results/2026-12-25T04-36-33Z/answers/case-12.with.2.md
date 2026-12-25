Linnet and Heron have both said they have nothing in `museums-records`, and Wren has closed. At 16:18 the folder was clean and its commits were all in `origin/main`, so you can go ahead.

**1. Check the folder once more**

```sh
cd /srv/museums
git -C /srv/museums-records status --short --ignored
```

This should print nothing. If it lists a file, stop and see whose it is. Lines starting with `!!` are ignored files, which `git worktree remove` deletes without warning.

**2. Detach the folder and take it away**

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records switch --detach origin/main
git worktree remove /srv/museums-records
```

If the removal is refused, there is something new in the folder. Look at it rather than adding `--force`.

**3. Bring your own checkout up to date**

```sh
git merge --ff-only origin/main
```

**4. Confirm**

```sh
git worktree list
git status --short --branch
```

The list should show `museums`, `museums-hours` and `museums-list`, with `museums-records` gone. The status should read `## main...origin/main`, with no "behind".

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, both locally and on GitHub unless it has been deleted there since. It is fully merged, so it can wait until January, but nobody should push to it. Linnet and Heron already have Wren's word to keep new notes on their own branches, so you don't need to send them anything.

Enjoy the break.
