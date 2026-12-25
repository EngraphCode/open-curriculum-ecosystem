Linnet and Heron have both said they have nothing in `museums-records`, and Wren's session is closed. At 16:18 the folder was clean, with every commit already on `main`, so you can go ahead. Run these in order, and stop if one fails.

**1. Detach the records folder and remove it**

```sh
git -C /srv/museums-records fetch origin "main:refs/remotes/origin/main"
git -C /srv/museums-records status --short --ignored
```

The second command should print nothing. If it lists a file, stop and see whose it is. Lines starting with `!!` are ignored files, which the removal below would delete without warning.

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
```

Don't add `--force` if the removal is refused, because a refusal means there is something in the folder to look at first.

**2. Bring your own checkout up to date**

```sh
git -C /srv/museums merge --ff-only origin/main
```

**3. Check the result**

```sh
git -C /srv/museums worktree list
git -C /srv/museums status --short --branch
```

The list should show only `museums`, `museums-hours` and `museums-list`. The status should read `## main...origin/main`, with no "behind".

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, both locally and on GitHub if it is still there. It is fully merged, so it can wait until January, but nobody should push to it in the meantime. Linnet and Heron already know to put new notes on their own branches.

Enjoy the break.
