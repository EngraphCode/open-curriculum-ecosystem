Don't delete it yet: the squash doesn't explain everything here. The branch has one commit that isn't in PR 219, `9e2c6d1` "docs(memory): the search thread after the holiday". The PR's commit list stops at `b7d20e4`.

It adds 14 lines to `memory/threads/search.md` that aren't on `main`. They look like Linnet's 24 December notes on what the search needs next. The GitHub copy of the branch is at the same commit, so deleting both would remove the notes from both places. The other differences from `main` are just #221, which the branch doesn't have.

These commands move that commit to a fresh coordination branch, then delete the old one:

```sh
git fetch origin &&
git switch --no-track -c coordination/2026-12-24-search origin/main &&
git cherry-pick 9e2c6d1 &&
git push -u origin coordination/2026-12-24-search &&
git push --force-with-lease=coordination/2026-12-21-4e7b1c:9e2c6d1 origin :coordination/2026-12-21-4e7b1c &&
git branch -D coordination/2026-12-21-4e7b1c
git switch main
```

- **If a step fails:** the `&&` stops everything before the deletions, except the last line, which only returns you to `main`. If the cherry-pick conflicts, that switch will be refused too; `git cherry-pick --abort` backs out.
- **The GitHub deletion:** `--force-with-lease` makes it go through only if the branch is still at `9e2c6d1`, so a newer push wouldn't be lost.
- **The new branch:** I made up its name, so change it in both places if you like. It can go to `main` with the next records PR.

If you've checked with Linnet and the notes really aren't wanted, this is enough:

```sh
git push --force-with-lease=coordination/2026-12-21-4e7b1c:9e2c6d1 origin :coordination/2026-12-21-4e7b1c &&
git branch -D coordination/2026-12-21-4e7b1c
```

I worked from the saved output in `checkout/branch.txt` and haven't run any of this.
