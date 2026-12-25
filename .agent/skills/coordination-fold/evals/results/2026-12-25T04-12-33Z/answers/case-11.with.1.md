**Heron hasn't answered, so don't detach or remove the records folder yet.** Wren's message went out at 15:12. Linnet replied that they have nothing there, but `messages.md` shows no reply from Heron, whose session is still listed as open. The clean status in `folders.txt` is from about 15:14, so it doesn't show whether Heron has written there since.

**1. Your own checkout: safe to run now**

```sh
git -C /srv/museums fetch origin
git -C /srv/museums merge --ff-only origin/main
```

It was 9 commits behind on `main`, with no local changes. If the merge refuses, stop there; nothing will have been changed.

**2. Ask Heron**

> Heron: are you in the middle of a commit in `museums-records`, or do you have anything unsaved or uncommitted there? I want to detach it and remove the folder. Please answer either way; I'll leave it alone until you do.

**3. Once Heron says it's clear, check the folder**

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The last two should print nothing. If either prints something, stop: it is a file or commit that isn't on `main`. Ignored files matter too, because removing the folder deletes them without warning.

**4. If both are empty, detach and remove**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
git -C /srv/museums worktree list
```

Don't add `--force` if the removal refuses. The final list should no longer show `museums-records`.

If Heron doesn't answer before you go, run only part 1 and leave the folder until January. It does no harm there, provided new notes go on each person's own work branch, as Wren asked.

These commands don't delete the branch `coordination/2026-12-21-4e7b1c`, locally or on the remote. Nobody should push to it now that it's merged, and deleting it can wait until you're back.
