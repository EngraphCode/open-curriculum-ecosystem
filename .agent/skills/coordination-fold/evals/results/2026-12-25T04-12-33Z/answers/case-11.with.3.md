Your own checkout can be updated now. The records folder has to wait for Heron: Wren told both sessions at 15:12, but only Linnet has answered. Heron is still open on `feat/visit-list` and could be partway through a commit in `museums-records`.

**1. Now: update `museums`**

```sh
git -C /srv/museums fetch origin
git -C /srv/museums merge --ff-only origin/main
```

If the merge refuses, it changes nothing. Leave it as it is rather than forcing it.

**2. Now: ask Heron**

> Heron, pull request 219 is merged and I am about to detach `/srv/museums-records` and remove the folder. Are you in the middle of a commit there, or do you have anything unsaved in it? Please answer either way. New notes go on `feat/visit-list`.

**3. Once Heron says they have nothing there: check the folder again**

The last check was at 15:14, over an hour ago.

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The last two commands should print nothing. If either prints something, stop there: it is a file or commit that may not be on `main`. Ignored files matter too, because removing the folder deletes them without warning.

**4. If both were empty: detach and remove**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
git -C /srv/museums worktree list
```

Don't add `--force` if the removal refuses. The final list should no longer show `museums-records`.

If Heron hasn't answered before you leave, do step 1 and leave the folder until January. Its records are already on `main` as of the 15:14 check, so waiting costs nothing. In that case, tell Linnet and Heron that the folder is still there and that nobody should commit in it.

These commands don't delete the branch `coordination/2026-12-21-4e7b1c`, locally or on the remote. It is merged and can also wait until January, but nobody should push to it.
