Run these in order. The folder listing is from 15:14, over an hour ago, and Heron hasn't answered Wren's message in `messages.md`, so check first.

**1. Check that nothing new is in the records folder**

```sh
git -C /srv/museums-records fetch origin
git -C /srv/museums-records status --short --branch --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

Go on only if `status` prints just the `##` branch line and `log` prints nothing. If a file or commit shows up, stop and leave the folder in place: it is probably someone's notes from after the merge. Ask Heron first, as Linnet has said they have nothing there.

**2. Detach the folder and take it away**

```sh
git -C /srv/museums-records switch --detach origin/main
git -C /srv/museums worktree remove /srv/museums-records
```

If `worktree remove` refuses, don't add `--force`. It means there are modified or untracked files in the folder.

**3. Bring your checkout up to date**

```sh
git -C /srv/museums merge --ff-only origin/main
```

The fetch in step 1 covers this too, because the folders share one repository. At 15:14 your checkout was on `main`, clean and 9 commits behind.

**4. Confirm**

```sh
git -C /srv/museums worktree list
git -C /srv/museums status --short --branch
```

`museums-records` should be gone from the list, and the status should read `## main...origin/main` with no "behind".

These commands don't delete the branch `coordination/2026-12-21-4e7b1c`, locally or on the remote (if it's still there). Its work is in `main`, so it can wait until January. Nobody should push to it in the meantime; Wren has already told Linnet and Heron to put new notes on their own branches.

Enjoy the break.
