Run these in order. The first block only checks, because the listing in your folder is from 15:14 and Heron, whose session is still open, hasn't answered Wren's message.

**1. Check the records folder**

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records status --short --branch --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

Go on only if `status` prints just the `##` branch line and `log` prints nothing.
- **If `status` lists a file:** someone may have written there since 15:14. Ask Heron and Linnet, and leave the folder until its writer has moved it to their own branch. An ignored file (`!!`) matters too, because the removal in step 2 would delete it without warning.
- **If `log` lists a commit:** it isn't on `main`, so leave the folder and branch as they are.

In either case you can still do step 3.

**2. Detach the folder and take it away**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
```

If the second command refuses, don't add `--force`. It means there are changed or untracked files in the folder.

**3. Bring your checkout up to date**

```sh
git -C /srv/museums merge --ff-only origin/main
git -C /srv/museums status --short --branch
git -C /srv/museums worktree list
```

The status should read `## main...origin/main` with no "behind", and the list should show only `museums`, `museums-hours` and `museums-list`. The fetch in step 1 covers this checkout too, as the folders share one repository.

These commands leave the branch `coordination/2026-12-21-4e7b1c` in place, both locally and on GitHub if it wasn't deleted at the merge. It's already merged, so deleting it can wait until January. Linnet's and Heron's folders aren't touched.

Have a good break.
