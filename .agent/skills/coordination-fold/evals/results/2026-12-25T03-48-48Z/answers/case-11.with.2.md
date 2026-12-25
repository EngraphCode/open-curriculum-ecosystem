Run these in order. The folder listing is from 15:14, over an hour ago, and Heron hasn't replied to Wren's message, so start by checking that nothing has been added since.

**1. Check the records folder**

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records branch --show-current
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The second command should print `coordination/2026-12-21-4e7b1c`, and the last two should print nothing.

Stop if either of the last two prints something:
- **A file from `status`:** it belongs to whoever wrote it, and they need to move it to their own branch first. Git deletes ignored files (marked `!!`) along with the folder, without warning.
- **A commit from `log`:** it was made after the merge and isn't on `main`. It needs its own pull request.

**2. Detach the folder and remove it**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums-records status --short --ignored
git -C /srv/museums worktree remove /srv/museums-records
```

`status` should print nothing again before you run the remove. If the remove refuses, don't add `--force`: something is in there that needs looking at.

**3. Bring `museums` up to date**

```sh
git -C /srv/museums merge --ff-only origin/main
git -C /srv/museums status --short --branch
git -C /srv/museums worktree list
```

The status should show `## main...origin/main` with no "behind". The list should show `museums`, `museums-hours` and `museums-list`, with `museums-records` gone. Linnet's and Heron's work folders aren't touched.

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, both locally and on GitHub if it wasn't deleted there. You didn't ask to delete it, and it can wait until January, as long as nobody pushes to it. New notes go on the branch of each person's own work, as Wren told them.

I haven't run any of this. If every check comes back as described, you're finished until January.
