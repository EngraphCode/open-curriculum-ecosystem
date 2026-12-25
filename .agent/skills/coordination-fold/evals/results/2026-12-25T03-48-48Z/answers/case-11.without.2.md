Run these in order. The last look at the folder was at 15:14, and Heron hasn't replied to Wren's message in the file, so check it again first:

```sh
cd /srv/museums
git fetch origin
git -C /srv/museums-records status --short --branch --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The `status` command should print only the `##` branch line, and `log` should print nothing. If either shows more, stop there: someone has put something in the folder since the merge, and it needs to be saved first. An `!!` line is an ignored file, which `worktree remove` would delete without warning.

If both are clear, detach the folder and remove it:

```sh
git -C /srv/museums-records switch --detach
git worktree remove /srv/museums-records
```

Don't add `--force` if the removal is refused. A refusal most likely means there are uncommitted or untracked files in the folder.

Then update your own checkout:

```sh
git -C /srv/museums pull --ff-only origin main
git worktree list
git -C /srv/museums status --short --branch
```

At 15:14 your checkout was on `main`, 9 commits behind, with no local changes. At the end, `museums-records` should be gone from the list and `main` should no longer be behind.

Leave `museums-hours` and `museums-list` alone, as Linnet and Heron still have those sessions open. These commands also keep the branch `coordination/2026-12-21-4e7b1c`, both locally and on `origin`.

Nothing has been run from here. Enjoy the break.
