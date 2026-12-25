The fold is merged, and the folder was clean at 15:14. **Heron hasn't answered Wren's 15:12 message**, though, and their session is still open, so check for late notes before removing anything.

**1. Fetch and check the records folder**

```sh
cd /srv/museums
git fetch origin
git -C /srv/museums-records status --short --ignored
git -C /srv/museums-records log --oneline origin/main..HEAD
```

The last two commands should print nothing. If either prints something or gives an error, skip step 2 and go to step 3. The folder can safely wait until January.
- **Files listed by `status`:** these are uncommitted or ignored files. Ask Heron and Linnet whose they are. Git would delete ignored files along with the folder without warning.
- **Commits listed by `log`:** these were made after the merge and are not on `main`. They need a pull request of their own.

**2. Detach the folder and take it away**

```sh
git -C /srv/museums-records switch --detach origin/main
git worktree remove /srv/museums-records
```

If either command refuses, stop there and don't add `--force`. A refusal to remove most likely means someone has just written a file there.

**3. Bring your own checkout up to date**

```sh
git -C /srv/museums merge --ff-only origin/main
git -C /srv/museums status --short --branch
git worktree list
```

The status should read `## main...origin/main`, with no "behind". The list should no longer show `museums-records`, unless you skipped step 2. `museums-hours` and `museums-list` should still be there, as Linnet and Heron are working in them.

These commands don't delete the branch `coordination/2026-12-21-4e7b1c`, locally or on the remote. It can stay until January, but nobody should push to it now that it is merged.

I haven't run any of this. The folder details come from Wren's 15:14 capture, so step 1 is what tells you how things stand now. Enjoy the break.
