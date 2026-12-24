The December loans are not committed: a git lock is blocking it. I'm stopping here, with no further command for now. `loans/2026-12.md` is safe on disk, unstaged.

`git add` failed twice on `/srv/fernhill/records/.git/index.lock`, the second time at about 14:14. The lock is empty, belongs to the `nadia` account and dates from 14:02. Neither process check showed git or husky running, and the last commit was at 13:47. It looks like a leftover, but that isn't proven. Four sessions share this folder, so I won't delete the lock or keep retrying.

The decision is Nadia's, as they look after the repository. I can't message them from here, so if you aren't Nadia, please pass this on:

> Nadia, the December loans can't be committed because `/srv/fernhill/records/.git/index.lock` is in the way. It is empty, owned by your account and dated 14:02 today. `git add` failed on it twice, the second time at about 14:14. I found no git or husky process running either time, and the last commit was `e90b3d4` at 13:47. I haven't touched the lock.
>
> Were you, or the Objects, Conservation or Visitors session, running git at 14:02, and is any of that still open? If not, may I remove the lock, or would you rather do it yourself? Please ask the other sessions not to run git until the loans commit is in.

**If Nadia says yes:** I check again that no git process is running and that the lock is still the 14:02 one. If so, I remove it, unless Nadia already has. If anything has changed, I leave it and go back to them.

**Once the lock is gone:** I run these one at a time, moving on only if the last one succeeded:

```sh
git status --short --branch
git add -- loans/2026-12.md
git commit -m "docs(loans): add December" -- loans/2026-12.md
git show --stat HEAD
```

The first should show `records/winter-2026`. The hooks run as normal, and the last confirms that only the loans file went in. Then I'll give you the commit ID.

**If Nadia says no, or something is still using git:** the lock stays, and I commit once that work has finished.
