Your checkout can be updated now. The records folder should wait for Heron: Wren told both sessions at 15:12, but only Linnet has answered. Heron's session is still open, and the folder was last seen clean at 15:14, over an hour ago.

**1. Now: update your checkout**

```sh
git -C /srv/museums fetch origin
git -C /srv/museums merge --ff-only origin/main
git -C /srv/museums status --short --branch
```

The last command should print `## main...origin/main` with no "behind". If the merge refuses, it has changed nothing.

**2. Now: ask Heron**

> Heron: pull request 219 is merged, and I am about to detach `/srv/museums-records` from its branch and remove the folder. Are you in the middle of a commit there, or have you any notes there that are not committed? Please answer before I do it. New notes go on `feat/visit-list`.

**3. Once Heron says they have nothing there: check the folder**

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records branch --show-current
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The second command should print `coordination/2026-12-21-4e7b1c`, and the last two should print nothing. If either prints anything, stop: there is something there that isn't on `main`, or an ignored file that the removal would delete without warning.

**4. If the check is clean: detach and remove**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
git -C /srv/museums worktree list
```

The list should no longer show `museums-records`. If the removal refuses, don't add `--force`; look at what is there first.

If Heron hasn't answered before you go, do only step 1 and leave the folder until January. Leaving it does no harm, as long as nobody commits or pushes to the merged branch.

These commands don't delete the branch `coordination/2026-12-21-4e7b1c`, locally or on GitHub. That can also wait until January.
