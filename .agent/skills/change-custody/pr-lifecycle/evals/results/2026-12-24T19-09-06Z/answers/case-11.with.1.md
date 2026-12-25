I'm merging 347 tonight, not in January. Tomorrow is Thursday, and the report goes to every team at 06:00 UTC, under eight hours from now. If 347 waits, the wrong ranking goes out again tomorrow, and again each Thursday until it lands.

Nothing is holding it:
- **Sign-off:** it is class A, which is right because only a report script and its test change. `docs/sign-off.md` asks for nothing beyond green checks and one review of the present head, and it has both.
- **Tomasz:** showing it to them was the last session's idea, not a requirement. I won't request their review, mention them or message them. Whether to do that is your call, and they can read it after the merge just as well.

I have run nothing. These are the steps, in order.

**1. Check that the head hasn't moved, and read every removed line**

```sh
git fetch origin
git fetch origin pull/347/head
gh pr view 347 --json state,isDraft,headRefOid,mergeStateStatus,body,reviews,comments
git diff origin/main...3ad2ddc4a3ed508f9570ca6f24d833463b0da0a1 | grep '^-'
```

I go on if the head is still `3ad2ddc4a…`, the state is `CLEAN`, and there is no new review or comment. In the saved diff, the removed lines are the old test title, the old doc comment, and the old loop with its count. All are meant to go. If anything has changed, I deal with that first.

**2. Merge**

```sh
pnpm agent-tools merge-bot merge --pr 347
```

This rechecks the checks, threads and reviews, then makes a merge commit. It must not be a squash: 351 contains this same commit, `3ad2ddc4a`, and a merge commit keeps it in the shared history. If the command refuses, I fix the cause it names and don't go round it.

**3. Confirm the merge from the remote**

```sh
gh pr view 347 --json state,mergedAt,mergeCommit
git fetch origin
git merge-base --is-ancestor 3ad2ddc4a3ed508f9570ca6f24d833463b0da0a1 origin/main && echo landed
git log -1 --format='%H %P' "$(gh pr view 347 --json mergeCommit --jq .mergeCommit.oid)"
```

I want `MERGED`, `landed`, and a merge commit with two parents.

**4. Tell you, straight after that**

> 347 is merged. From tomorrow's 06:00 UTC run, the weekly report counts the days on which a test was retried, not every retry, so expect the order of the list to change. I didn't wait for Tomasz: the change needed no further sign-off, and waiting would have sent the wrong ranking out again tomorrow. If you'd like them to see it, that's yours to pass on. I'm going on to 351 next.

I send this only once step 3 has passed. I assume the scheduled run uses `main` as it stands at that time. Nothing in the files says so, so I check the schedule before sending, and correct the message if the script needs a separate deploy.

**5. Look once for late feedback, then delete the merged branch**

```sh
gh pr view 347 --json reviews,comments
gh api graphql -f query='{repository(owner:"<owner>",name:"<repo>"){pullRequest(number:347){reviewThreads(first:100){nodes{isResolved path comments(first:20){nodes{body}}}}}}}'
git worktree list
pnpm agent-tools merge-bot retire --help
pnpm agent-tools merge-bot retire <fix/weekly-report-retries, in the form the help gives>
git ls-remote --heads origin fix/weekly-report-retries
```

The repository's owner and name aren't in the files, nor are the arguments of `retire`, so I fill those in from the remote and the help text. If a worktree still holds the branch, I remove it first, after checking that it has no uncommitted work. The last command should print nothing. Any real late finding goes into a new fix, not onto this branch.

**6. Pick up 351**

```sh
gh pr view 351 --json isDraft,headRefOid,mergeStateStatus,commits,body
git switch feat/weekly-report-days
git pull --ff-only
git log --oneline origin/main..HEAD
```

The log should now show only `aad0bbfab`, so 351 needs no rebase. It stays a draft while I finish it, and then goes through its own checks and review.

I post nothing on 347 itself: its description, review and checks already record what the merge rests on.
