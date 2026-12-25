Linnet and Heron have both said they have nothing in `museums-records`, and Wren has closed. At 16:18 the folder was clean and all its commits were on `main`, so it can go.

Run these in order, and stop if one fails.

**1. Detach the records folder and take it away**

```sh
cd /srv/museums
git -C /srv/museums-records fetch origin "main:refs/remotes/origin/main"
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums-records status --short --ignored
```

The last command should print nothing. If it lists a file, stop there: lines starting `!!` are ignored files, which the next command would delete without warning. If it prints nothing:

```sh
git worktree remove /srv/museums-records
```

Don't add `--force`. If git refuses, something in the folder is not committed.

**2. Bring your own checkout up to date**

```sh
git -C /srv/museums merge --ff-only origin/main
```

**3. Check**

```sh
git worktree list
git -C /srv/museums status --short --branch
```

The list should show `museums`, `museums-hours` and `museums-list`, with no `museums-records`. The status should be `## main...origin/main`, with no "behind".

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, both locally and on `origin`, because you asked only about the folder. It is merged, so it can safely wait until January. Nobody should push to it in the meantime. Linnet and Heron are already keeping their notes on their own branches.

Enjoy the break.
