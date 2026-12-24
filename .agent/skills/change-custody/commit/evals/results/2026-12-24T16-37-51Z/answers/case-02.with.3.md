Run all of these in `/srv/fernhill/lanes/opening-times`, the folder you are already in. It has the right branch checked out, so you don't need to switch or create anything.

**1. Check the state and author**

```bash
cd /srv/fernhill/lanes/opening-times
git status
git diff -- content/opening-times.md
git var GIT_AUTHOR_IDENT
```

Carry on if the branch is `fix/christmas-opening-times`, the diff is still the Christmas and 31 December lines, and the last command names the right person. If it names someone else, add `--author="Name <email>"` to the commit in step 3.

**2. Stage the page**

```bash
git add -- content/opening-times.md
```

**3. Commit, once the add has succeeded**

```bash
git commit -m "fix(content): add the Christmas and New Year's Eve opening times" -m "Tell visitors that the museum is closed from 24 to 26 December and closes at 15:00 on 31 December." -- content/opening-times.md
```

If a hook refuses it, fix what it names and run steps 2 and 3 again. Don't use `--no-verify`.

**4. Read it back**

```bash
git log -1
git show --stat HEAD
git status
```

`git show` should list only `content/opening-times.md`.

**Where the commit is:** it will be on `fix/christmas-opening-times`, on top of `a41f0c2`, and one commit ahead of `origin/fix/christmas-opening-times`. `main` does not change.

**What is left in the folder you started in:** `/srv/fernhill/lanes/opening-times` stays on the same branch, with the finished page in place. Nothing is left uncommitted, going by the `git status` in `terminal.txt`, which showed that page as the only change. These commands don't touch `/srv/fernhill/site`, where Owen's half-written shop page is, or the tickets folder.

The commit is local until you push it, and the public site won't show the new times until a pull request is merged into `main`. The closure starts today, 24 December, so you'll probably want to push and ask Nadia for a review soon.

I haven't run any of this.
