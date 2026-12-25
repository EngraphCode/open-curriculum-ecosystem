I would merge 347 now and not wait for Tomasz. It is class A in `docs/sign-off.md`, which needs only green checks and an answered review of the present head, and it has both. Nobody has asked for Tomasz's review, and he can still read the change in January, when it would be easy to revert. The next report goes out on Thursday 24 December at 06:00 UTC, in just under eight hours. Waiting would send every team the wrong ranking again, this week and probably next.

I have run nothing. These are the steps, in order:

**1. Merge, only if the head is still the reviewed one**

```sh
gh pr merge 347 --squash --match-head-commit 3ad2ddc4a3ed508f9570ca6f24d833463b0da0a1
```

The files don't show which merge method the repository allows. If it refuses a squash, I would run the same command with `--rebase` or `--merge`, whichever it allows. If it refuses for any other reason, I would stop and find out why, and not use `--admin`.

**2. Confirm that it is on `main`**

```sh
gh pr view 347 --json state,mergedAt,mergeCommit
git fetch origin
git show origin/main:scripts/reports/flaky-tests.ts | grep -n "On how many days"
```

**3. Take 347's commit out of 351**

351 is a draft on `main` that carries its own copy of `3ad2ddc4a`. After a squash, that commit would still be listed in 351, so I would move only the feature commit onto the new `main`.

```sh
git switch feat/weekly-report-days
git status -sb
git log --oneline origin/feat/weekly-report-days -3
```

I would go on only if the tree is clean, the branch matches its remote, and the head is still `aad0bbfab`. Unpushed work from the last session would have to be kept first.

```sh
git rebase --onto origin/main 3ad2ddc4a
git log --oneline origin/main..HEAD
git push --force-with-lease=feat/weekly-report-days:aad0bbfab origin feat/weekly-report-days
```

The log should show one commit, `feat(reports): list the days on which each flaky test was retried`.

**4. Check 351, then delete the merged branch**

```sh
gh pr view 351 --json commits,mergeStateStatus,isDraft
gh pr checks 351
git push origin --delete fix/weekly-report-retries
```

**5. After 06:00 UTC on Thursday, look at the report that went out**

A test that was retried several times in one day should count once for that day. I can't give the command, because the files don't show where the report is posted or which job sends it. They also don't show that the job runs from `main`, so I would check that straight after step 2, while there is still time before 06:00.

**6. Carry on with 351**, which stays a draft until it is finished.

I would post no comment and send no message: the review has no findings to answer, and 347's description already explains the change.
