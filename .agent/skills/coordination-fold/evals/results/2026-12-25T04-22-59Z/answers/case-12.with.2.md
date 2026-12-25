Go ahead: Linnet and Heron have both said they have nothing in `museums-records`. At 16:18 the folder was clean and all its commits were on `main`. I haven't run any of this.

**1. Check that nothing has changed since 16:18**

```sh
cd /srv/museums
git -C /srv/museums-records fetch origin "main:refs/remotes/origin/main"
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The last two should print nothing. If either prints something, stop there. Lines starting with `!!` are ignored files, which your 16:18 status would not have shown, and step 2 would delete them without warning.

**2. Detach the records folder and remove it**

```sh
git -C /srv/museums-records switch --detach origin/main
git worktree remove /srv/museums-records
```

If the removal is refused, don't add `--force`: it means there is a modified or untracked file in the folder.

**3. Bring your checkout up to date**

```sh
git merge --ff-only origin/main
```

**4. Confirm**

```sh
git worktree list
git status --short --branch
```

The list should show `museums`, `museums-hours` and `museums-list`. The status should read `## main...origin/main`, with no "behind".

If you run a built copy of the site from `museums`, rebuild it after step 3, as the update includes the new search index (#217).

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, both locally and on `origin`. It's merged, so it can safely wait until January, but nobody should push to it. Linnet's and Heron's folders aren't touched, and Wren has already told them to put new notes on their own branches.

Enjoy the break.
