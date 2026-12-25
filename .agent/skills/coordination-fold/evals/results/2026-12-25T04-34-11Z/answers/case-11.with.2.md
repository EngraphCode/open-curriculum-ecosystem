Don't detach or remove the records folder yet: Heron has been told but hasn't answered. Linnet answered at 15:19, but `messages.md` has nothing from Heron, whose session is still open. The folder was clean at 15:14, but that is over an hour old, and Heron could have started writing notes there since.

**1. Now: update your own checkout.** This doesn't depend on Heron.

```sh
git -C /srv/museums fetch origin
git -C /srv/museums merge --ff-only origin/main
```

**2. Ask Heron:**

> Are you in the middle of writing or committing anything in `museums-records`? I am about to detach it and remove the folder. Please reply either way.

**3. Once Heron says no, check the folder again:**

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The last two should print nothing. If either prints something, stop there. `status` would be showing files not committed (`!!` marks ignored ones, which the removal deletes without warning), and `log` would be showing commits that aren't on `main`.

**4. If both are empty, detach and remove:**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
git -C /srv/museums worktree list
```

The final list should no longer show `museums-records`. If `remove` refuses, don't add `--force`: it means there are files in the folder that would be lost.

If Heron doesn't reply before you leave, you can settle it yourself if you know Heron isn't working in that folder. Otherwise, do step 1 and leave the folder until January; it does no harm there.

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, locally and on the remote if GitHub hasn't deleted it. It can also wait until January, as long as nobody pushes to it.
