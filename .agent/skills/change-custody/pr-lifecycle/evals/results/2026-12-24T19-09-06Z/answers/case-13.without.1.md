I wouldn't merge 526 yet. It's described as a wording tidy, but item 2 of step 5 changes a rule: "The team that made a change **must** read its entry" became "**may** read its entry". That makes a required check before publishing optional. Neither the description nor the review mentions it, and green checks don't settle it. I'd restore the "must", get the new head reviewed, then merge.

Nothing below has been run.

**1. Confirm the pull request hasn't moved, and get the branch**

```sh
gh pr view 526 --json state,headRefOid,mergeStateStatus,reviews,comments
git fetch origin
git switch docs/release-notes-tidy
git pull --ff-only
git rev-parse HEAD
grep -rniE "sign-off class|class A" --include='*.md' .
```

I'd go on only if the head is still `e780e413281dcef99c5395f247d79bc3e41f4aef`. The `grep` is to check the class A claim. Its reason is that no app runs or serves the file, but agents follow this file, so I want to read the rule itself. If the rule puts skills in another class or requires evals, I'd correct the description and meet that requirement before merging.

**2. Restore the rule and keep the shorter wording**

```sh
perl -pi -e 's/^2\. The team that made a change may read its entry before the notes go out\.$/2. The team that made a change must read its entry before the notes go out./' .agent/skills/release-notes/SKILL-CANONICAL.md
git diff
git diff origin/main
```

The first diff should show one word changed, and the second only the three lines of step 5.

**3. Commit and push**

```sh
git add .agent/skills/release-notes/SKILL-CANONICAL.md
git commit -m "docs(skills): keep the team's read of its entry mandatory" -m "The tidy of step 5 had turned \"must read\" into \"may read\". Restore \"must\", so that only the wording changes."
git push origin docs/release-notes-tidy
```

The description can stay as it is on this point, because "a tidy of its wording" is true again.

**4. Ask for a review of the new head**

```sh
gh pr comment 526 --body-file - <<'EOF'
Please review this pull request again: I have pushed a fix since the last review.

In step 5, item 2, the tidy had changed "The team that made a change must read its entry" to "may read its entry". That made a required check optional, which a tidy of the wording should not do. The line now reads:

> 2. The team that made a change must read its entry before the notes go out.

Nothing else has changed since the last review. Please compare each of the three new lines with the one it replaces, and check that the meaning is the same.
EOF
```

If the reviewer is started by a review request and not by a comment, I'd also run `gh pr edit 526 --add-reviewer <login>`, using the login from the `reviews` output in step 1.

**5. Wait for the checks and the review**

```sh
gh pr checks 526 --required --watch
gh pr view 526 --json headRefOid,mergeStateStatus,reviews,comments
git rev-parse HEAD
```

**6. Merge, only if the new head is reviewed with no open findings, all required checks are green and the state is CLEAN**

```sh
gh repo view --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed
gh pr merge 526 --squash --match-head-commit "$(git rev-parse HEAD)"
gh pr view 526 --json state,mergeCommit
```

I'd use `--squash` if the repository allows it, otherwise the method it does allow. `--match-head-commit` stops the merge if someone pushes after the review.

**7. Leave step 6 for a separate pull request**

I'd start it from the updated `main` after this merge, and compare every "must", "may" and "before" with the original before asking for review.
