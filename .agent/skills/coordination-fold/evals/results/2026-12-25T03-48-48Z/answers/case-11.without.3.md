Check the folder again first. The last recorded look at it was at 15:14, and Heron, whose session is still open, hasn't answered Wren's 15:12 message in `messages.md`. Heron could have written notes there since.

**1. Check the records folder**

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The last two should print nothing. If either prints something, stop before step 2:
- **Output from `status`:** there are uncommitted or ignored files in the folder. Ask Heron about them.
- **Output from `log`:** there are commits that pull request 219 did not take to `main`. They need a new pull request.

**2. Detach the folder and remove it**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
```

If `worktree remove` refuses, don't add `--force`. It means something has been changed or added in the folder since the check.

**3. Update your own checkout**

```sh
git -C /srv/museums pull --ff-only origin main
```

At 15:14 this checkout was on `main`, clean and 9 commits behind.

**4. Confirm**

```sh
git -C /srv/museums worktree list
git -C /srv/museums status --short --branch
```

The list should no longer show `museums-records`, but should still show `museums-hours` and `museums-list`, where Linnet and Heron are working. The status should show `## main...origin/main` with no "behind".

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, both locally and on the remote.

Have a good break!
