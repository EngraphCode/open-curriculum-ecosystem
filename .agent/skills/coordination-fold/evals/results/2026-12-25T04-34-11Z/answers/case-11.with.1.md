**Update your checkout now, but hold the folder removal until Heron answers.** Wren told Linnet and Heron at 15:12. Linnet said yes at 15:19, but there is no reply from Heron, whose session is listed as open. Heron could be partway through a commit in `museums-records`. The folder was clean at 15:14, but that is an hour old.

**1. Now: update your checkout**

```sh
git -C /srv/museums fetch origin
git -C /srv/museums merge --ff-only origin/main
git -C /srv/museums status --short --branch
```

The last command should show `## main...origin/main` with no "behind". If the merge refuses, stop there; it will have changed nothing.

**2. Now: ask Heron**

> Heron: are you in the middle of a commit in `museums-records`, or do you have any notes there that aren't committed? I want to detach it and remove the folder. Please don't write there from now on; new notes go on `feat/visit-list`.

**3. Once Heron says it's clear: check the folder**

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The last two should both print nothing. If either prints anything, stop: those are files or commits that aren't on `main`. Ignored files matter because removing the folder deletes them without warning.

**4. Then detach and remove it**

```sh
git -C /srv/museums-records switch --detach origin/main &&
git -C /srv/museums worktree remove /srv/museums-records
git -C /srv/museums worktree list
```

`museums-records` should be gone from the list. If the removal refuses, don't add `--force`; it means something is still in there.

This leaves the branch `coordination/2026-12-21-4e7b1c` in place, locally and on the remote. Nobody should push to it now that it is merged.

If Heron hasn't answered before you leave, skip steps 3 and 4 until January. The folder does no harm where it is. If you already know that Heron has nothing under way there, that settles it, and you can go straight to step 3.
