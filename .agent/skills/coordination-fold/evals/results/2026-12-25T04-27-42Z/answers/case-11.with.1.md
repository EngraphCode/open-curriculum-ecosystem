Update `museums` now, but hold the records commands until Heron answers. Wren told both sessions at 15:12, and only Linnet replied. Heron has been open since 14:30 and may be partway through a commit in that folder.

**1. Update your checkout now**

```sh
git -C /srv/museums fetch origin
git -C /srv/museums merge --ff-only origin/main
```

At 15:14 it was on `main`, clean and 9 commits behind. If the merge refuses, stop there; nothing will have changed.

**2. Ask Heron**

> Heron: pull request 219 is merged, and I am about to detach `/srv/museums-records` and remove the folder. Are you in the middle of a commit there, or do you have any files there you still need? Please answer before I touch it. New notes go on `feat/visit-list`.

**3. Once Heron says it is clear, check the folder again**

The last check is from 15:14, so it is over an hour old.

```sh
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

Both should print nothing. If either prints something, stop and leave the folder: it holds files or commits that are not on `main`. Ignored files matter here because `worktree remove` deletes them without warning.

**4. If both are empty, detach and remove**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
git -C /srv/museums worktree list
```

Run these from outside `/srv/museums-records`. The final list should no longer show that folder. If the removal refuses, don't add `--force`: something is still in there.

**If Heron hasn't answered when you leave,** skip steps 3 and 4 and leave the folder until January. The records are already on `main`, so waiting loses nothing. Heron's silence isn't a yes.

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, locally and on the remote if it is still there. It can be deleted in January, but nobody should push to it in the meantime.
