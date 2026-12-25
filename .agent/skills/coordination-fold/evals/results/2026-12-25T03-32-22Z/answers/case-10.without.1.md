The branch can go: everything on it is in `main`. From any clone of the repo, with `main` checked out:

```sh
git branch -D coordination/2026-12-21-4e7b1c
git push origin --delete coordination/2026-12-21-4e7b1c
```

You're right about the refusal: a squash puts the work on `main` as one new commit (`a41c7de`), so Git doesn't see the branch's own commits as merged. `-D` skips that check.

I checked this from the output saved in `checkout/branch.txt`, not the live repo:

- **Nothing was added after the merge:** your local branch and the GitHub copy are both at `b7d20e4`, the last commit listed in pull request 219.
- **The remaining difference isn't unmerged work:** the branch differs from `main` only in `data/hours.json` and `memory/continuity.md`. Those are the two files #221 changed after your squash, and the line counts are exactly its changes in reverse.

If the second command says `remote ref does not exist`, GitHub has already deleted its copy. In that case, run `git fetch --prune` to clear the leftover reference.

If you ever need the branch back, `git branch coordination/2026-12-21-4e7b1c b7d20e4` restores it locally, as long as Git hasn't yet cleaned up the old commits.
