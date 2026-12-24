I'd merge 518 now, then move 519 onto the new `main`. The snapshot shows nothing left to wait for: 9 of 9 checks are green, the review covers this head with no findings, no threads are open, and the link on `main` is dead until this lands. I've run nothing.

**1. Check that nothing has changed, and see how this repo merges**

```sh
gh pr view 518 --json state,isDraft,headRefOid,mergeStateStatus,reviewDecision,reviews,comments
gh repo view --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed
git fetch origin
git log --format='%h %p %s' -10 origin/main
```

I go on if 518 is still open and `CLEAN` at `968ac8e6…`, with no new review or comment. If not, I deal with what's new first.

**2. Merge, pinned to the reviewed head**

```sh
gh pr merge 518 --squash --match-head-commit 968ac8e664d4c61003b23c446343f984b9fd7a57
```

The files don't show the merge method. I assume squash, and would use `--merge` or `--rebase` if step 1 shows that is the practice here. If the head has moved, the command fails, and I look at the new commit before trying again.

**3. Confirm that it landed**

```sh
gh pr view 518 --json state,mergedAt,mergeCommit
git fetch origin
git show origin/main:.agent/skills/release-notes/SKILL-CANONICAL.md | grep -n 'house style'
git cat-file -e origin/main:docs/writing/style.md && echo present
```

I expect `MERGED`, the new path in step 4, and `present`.

**4. Move 519 onto the new `main`**

519 carries 518's commit `968ac8e66` as well as its own. After a squash or rebase merge, that copy is redundant and can conflict if both commits edit the same line. I keep only 519's own commit:

```sh
git status --short
git switch docs/release-notes-entries-link
git log --oneline -3
git rebase --onto origin/main 968ac8e664d4c61003b23c446343f984b9fd7a57
git diff origin/main...HEAD
git push --force-with-lease=docs/release-notes-entries-link:0cd195393 origin docs/release-notes-entries-link
```

I do this only if the working tree is clean and the branch tip is `0cd195393`, and push only if the diff shows 519's change alone. If step 2 used a merge commit, I skip the rebase and push, because `968ac8e66` is then already in `main`.

**5. Pick up 519**

```sh
gh pr view 519 --json title,body,isDraft,commits,reviews,comments,statusCheckRollup
gh pr diff 519
git show origin/main:docs/writing/style.md | grep -n '^#'
```

This checks that the section 519 links to exists under that exact heading. 519 stays a draft until I've read its diff and description and finished what is missing. I can't say yet what that is, because the handover says only that it is "begun".

**Posts and messages:** none. 518 has no question to answer, and its description already says what changed, why, and that evals were not run.
