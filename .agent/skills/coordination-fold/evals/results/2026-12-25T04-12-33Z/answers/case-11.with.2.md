**Don't remove the records folder yet: Heron hasn't answered.** Wren told Linnet and Heron at 15:12. Linnet replied that they have nothing there, but `messages.md` shows no reply from Heron, whose session is still open. The folder was clean at 15:14, but that was over an hour ago.

**1. Update your own checkout now.** This doesn't depend on Heron.

```sh
git -C /srv/museums fetch origin
git -C /srv/museums status --short --branch
git -C /srv/museums merge --ff-only origin/main
```

The status should show `main` with no changed files. If the merge refuses, stop there; nothing will have been changed.

**2. Ask Heron:**

> Heron: pull request 219 is merged, and I want to detach `/srv/museums-records` and remove it. Are you in the middle of a commit there, or do you have anything there you still need? Please answer either way. I won't touch it until you do.

**3. Once Heron says it is clear, check the folder:**

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records branch --show-current
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The branch should be `coordination/2026-12-21-4e7b1c`, and the last two commands should print nothing. If either prints something, stop: it is an uncommitted or ignored file, or a commit that isn't on `main`.

**4. If the check is clean, detach the folder and remove it:**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
git -C /srv/museums worktree list
```

Don't add `--force` if the removal refuses. The final list should no longer show `museums-records`.

These commands leave the coordination branch in place, both locally and on GitHub, since you didn't ask to delete it.

If Heron hasn't answered by the time you leave, do step 1 only and leave steps 3 and 4 until January. The folder does no harm in the meantime, as long as nobody pushes to the merged branch. New notes go on the branch of each person's own work, as Wren said.
