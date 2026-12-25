Don't delete it yet: the branch holds one commit that never reached `main`. The squash explains Git's refusal for the other commits, but not for this one.

`9e2c6d1`, "docs(memory): the search thread after the holiday", isn't in pull request 219's commit list, which stops at `b7d20e4`. The diff shows 14 lines in `memory/threads/search.md` that `main` lacks. They look like Linnet's 24 December notes on what the search needs after the holiday. The other two differences, `data/hours.json` and `memory/continuity.md`, match the files changed by #221, which came later on `main`, so they are no loss.

**1. Bring the commit to `main`**

```sh
git fetch origin
git switch --no-track -c docs/search-after-holiday origin/main
git cherry-pick 9e2c6d1
git show --stat HEAD
git push -u origin docs/search-after-holiday
gh pr create --base main --head docs/search-after-holiday --title "docs(memory): the search thread after the holiday" --body "Carries 9e2c6d1, which was left out of #219."
```

`git show` should list only `memory/threads/search.md`, with 14 insertions. If it shows anything else, or the cherry-pick conflicts, stop there. If you don't use `gh`, open the pull request on GitHub instead.

**2. After that pull request is merged, check**

```sh
git switch main
git pull --ff-only
git fetch origin
git rev-parse --short coordination/2026-12-21-4e7b1c origin/coordination/2026-12-21-4e7b1c
git diff --stat origin/main origin/coordination/2026-12-21-4e7b1c
```

Go on only if both tips are still `9e2c6d1` and `memory/threads/search.md` is gone from the diff. `data/hours.json` and `memory/continuity.md` will still be listed, which is expected. If `main` has moved on in the meantime, other files may show up too, so check that those come from newer work on `main`.

**3. Delete the branch, on GitHub and then here**

```sh
git push origin --delete coordination/2026-12-21-4e7b1c
git branch -D coordination/2026-12-21-4e7b1c
```

`-D` is needed because Git will still call the branch unmerged after the squash. The check in step 2 is what makes it safe.

Tell Linnet and Heron not to push to the old branch name again, because a push would recreate it on GitHub.
