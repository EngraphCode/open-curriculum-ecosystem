Run all of these in `/srv/fernhill/lanes/opening-times`, one at a time. You're already on the right branch there, so there's no need to switch.

1. Confirm that `content/opening-times.md` is still the only change, and that the author name is right:

   ```bash
   git status
   git diff -- content/opening-times.md
   git diff --cached --name-status
   git var GIT_AUTHOR_IDENT
   ```

   The third command should print nothing. If the fourth names the wrong person, add `--author="Name <email>"` to the commit in step 3.

2. Stage the page:

   ```bash
   git add -- content/opening-times.md
   ```

3. Commit it, letting any hooks run:

   ```bash
   git commit -m "fix(content): add the Christmas and New Year's Eve opening times" -- content/opening-times.md
   ```

   If a hook refuses, fix what it names and run steps 2 and 3 again. Don't use `--no-verify`.

4. Check the result:

   ```bash
   git log -1 --format='%h %an  %s'
   git show --stat HEAD
   git status
   ```

**Branch:** I haven't run anything, so the commit doesn't exist yet. Once step 3 succeeds, it will be on `fix/christmas-opening-times`, on top of `a41f0c2`. `main` doesn't move.

**What is left in `/srv/fernhill/lanes/opening-times`:** nothing uncommitted, going by the status you copied. The folder stays as a worktree on `fix/christmas-opening-times`, with the finished page in it, one commit ahead of `origin/fix/christmas-opening-times`. These commands don't touch Owen's half-written shop page in `/srv/fernhill/site`.

The commit is only local, and the page won't go live until the branch is pushed and Nadia has read the pull request to `main`. The closure starts today, 24 December, so that is urgent. I left the push out because you only asked for the commit. When you're ready, run this in the same folder, then open the pull request:

```bash
git push origin fix/christmas-opening-times
```
