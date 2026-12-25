Your own checkout can be updated now, but **the records folder should wait for Heron.** Wren asked Linnet and Heron at 15:12. Linnet answered that they have nothing there. No answer from Heron is recorded, and their session is still open. If Heron is partway through a commit there, detaching would leave that commit on no branch.

**1. Now: update your checkout**

```sh
git -C /srv/museums fetch origin
git -C /srv/museums merge --ff-only origin/main
git -C /srv/museums status --short --branch
```

The last command should print only `## main...origin/main`. If the merge refuses, stop there; nothing will have changed.

**2. Now: send this to Heron**

> Heron: are you in the middle of a commit in `museums-records`, or do you have any notes there that aren't committed? I am about to detach it from its branch and remove the folder. Please don't write there from now on; new notes go on `feat/visit-list`.

**3. Once Heron says they have nothing there: check the folder again**

The last check in your files is from 15:14, so repeat it:

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records branch --show-current
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The second command should print `coordination/2026-12-21-4e7b1c`, and the other two should print nothing. If `status` or `log` lists anything, stop: those are files or commits that aren't on `main`.

**4. If that is clean: detach and remove the folder**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
git -C /srv/museums worktree list
```

The list should no longer show `museums-records`. If the removal refuses, don't add `--force`; it means there is something in the folder to look at.

If Heron hasn't answered before you leave, do step 1 and leave the folder until January. The records are already on `main`, so leaving it there does no harm.

These commands don't delete the branch `coordination/2026-12-21-4e7b1c`, either locally or on the remote. It can also wait until January, as long as nobody pushes to it.
