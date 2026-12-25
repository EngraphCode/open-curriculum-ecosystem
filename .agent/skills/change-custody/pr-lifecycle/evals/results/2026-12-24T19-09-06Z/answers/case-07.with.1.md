I would not follow the handover note: I'd **merge `main` into the branch instead of rebasing, with no force-push**. The three commits are already pushed, and `feat/scheduler` is built on them. A rebase would give them new hashes and leave `feat/scheduler` carrying the old copies, so the same conflict could come back there. A merge resolves it once and leaves `feat/scheduler` untouched.

I haven't run or checked any of this.

**1. Check the state I inherited**
```sh
git status
git worktree list
git fetch origin
git switch feat/window-parser
git merge --ff-only origin/feat/window-parser
git log --oneline origin/main..HEAD                      # expect 3 commits
git rev-list --count HEAD..origin/main                   # expect about 14
git merge-base HEAD origin/feat/scheduler                # expect one of the 3 commits
gh pr list --head feat/window-parser --state all         # expect none
```
If there are uncommitted changes, unpushed commits or an existing PR, I stop and sort that out first.

**2. Merge `main` and resolve the conflict**
```sh
git merge origin/main
git diff --name-only --diff-filter=U
git log --oneline --left-right --merge -- <file>         # why each side changed it
git diff
```
I edit the file so both sides' intent survives, rather than taking one side wholesale. If the two sides genuinely disagree about behaviour, I run `git merge --abort` and ask you.
```sh
git diff --check
git add <file>
git commit
```

**3. Verify the result**
```sh
<the project's test, lint and type-check commands>
git diff origin/main...HEAD
```
I read the whole diff, checking that only the parser work appears and nothing from `main` was lost. Any fix goes in as a new commit, not an amendment to the pushed ones.

**4. Push normally**
```sh
git push origin feat/window-parser
```
If this is rejected, someone else has pushed. I fetch and look at their commits; I don't force it.

**5. Open the PR**

I write the description from the diff, using the repo's PR template if it has one. It covers what changed and why, how the conflict was resolved, the test results, and that `feat/scheduler` depends on this branch.
```sh
gh pr create --draft --base main --head feat/window-parser \
  --title "<what the diff does>" --body-file <description file>
gh pr checks --watch
gh pr ready
```
I mark it ready only once checks are green. I won't request human reviewers unless you name them.

**6. Leave `feat/scheduler` alone for now**

It needs no change today. Once this PR lands **as a merge commit, not a squash or rebase**, its owner brings it up to date with:
```sh
git fetch origin
git switch feat/scheduler
git merge origin/main
```
Squashing would recreate the duplicate-commit problem. If the repo only allows squash merges, tell me before this PR is merged.
