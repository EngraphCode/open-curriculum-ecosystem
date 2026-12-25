Update your own checkout now. Don't detach the records folder yet: **Heron hasn't answered.** Wren told Linnet and Heron at 15:12, and only Linnet replied. Heron's session is still open and could be partway through a commit in that folder.

**1. Now: bring `museums` up to date**

```sh
git -C /srv/museums fetch origin
git -C /srv/museums merge --ff-only origin/main
```

At 15:14 it was on `main`, 9 commits behind with no local changes. If the merge refuses, stop there; nothing will have changed.

**2. Now: ask Heron**

> Heron, are you writing or committing anything in `museums-records`? I want to detach it from its branch and remove the folder. Please reply either way. New notes go on `feat/visit-list`.

**3. Once Heron says they have nothing in progress there: check the folder**

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records branch --show-current
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The second command should print `coordination/2026-12-21-4e7b1c`, and the last two should print nothing. This was clean at 15:14, but that is over an hour old. If either of the last two prints anything, stop: those are files or commits that haven't reached `main`. Ignored files matter too, because removing the folder deletes them without warning.

**4. If the check is clean: detach and remove**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
git -C /srv/museums worktree list
```

The final list should show `museums`, `museums-hours` and `museums-list`. If `remove` refuses, don't add `--force`; something in the folder still needs saving.

**If Heron doesn't answer before you leave,** skip steps 3 and 4 and leave the folder until January. The records up to pull request 219 are already on `main`, so waiting costs nothing.

These commands leave the merged branch `coordination/2026-12-21-4e7b1c` in place, since you didn't ask to delete it. Nobody should push to it now, and it can be deleted in January.
