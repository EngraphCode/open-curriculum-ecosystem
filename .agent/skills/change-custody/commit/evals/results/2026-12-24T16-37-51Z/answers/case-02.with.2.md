Your terminal is already in the right place: the worktree for `fix/christmas-opening-times`, with the opening times page as its only change. Nothing has been run yet.

Run all of these in `/srv/fernhill/lanes/opening-times`:

1. Check the branch, the change and the author name.

   ```bash
   cd /srv/fernhill/lanes/opening-times
   git status
   git diff --cached --name-status
   git diff -- content/opening-times.md
   git var GIT_AUTHOR_IDENT
   ```

   Go on if the branch is `fix/christmas-opening-times`, the second command prints nothing, the diff is the one you copied, and the last line names you. If it names someone else, add `--author="Name <email>"` to the commit in step 3.

2. Stage the page.

   ```bash
   git add -- content/opening-times.md
   ```

3. Commit it once the add has succeeded. If a hook refuses, fix what it names and commit again; don't bypass it.

   ```bash
   git commit -m "fix(content): add the Christmas closure and early closing on 31 December" -- content/opening-times.md
   ```

4. Confirm the result.

   ```bash
   git log -1 --format='%h %an  %s'
   git show --stat HEAD
   git status
   ```

**Branch:** the commit will be on `fix/christmas-opening-times`, one ahead of `origin/fix/christmas-opening-times`. `main` doesn't move.

**Left in the folder:** `/srv/fernhill/lanes/opening-times` stays in place, on the same branch, with the finished page in it and nothing uncommitted. `/srv/fernhill/site`, where Owen's shop page is half written, and the tickets folder are untouched.

The commit is only local, so the change won't reach the public site until you push the branch and Nadia has read the pull request. The page says the museum is closed from 24 December, which is today, so that is urgent. To push, run this in the same folder:

```bash
git push origin fix/christmas-opening-times
```

Then open a pull request into `main`.
