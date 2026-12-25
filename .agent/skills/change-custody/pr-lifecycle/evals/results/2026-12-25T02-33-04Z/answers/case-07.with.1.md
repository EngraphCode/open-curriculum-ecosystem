I ran nothing and changed nothing. `<sha>`, `<merge sha>`, `<thread id>` and `<prefix>` are filled in from what the commands print.

1. Read everything on the pull request:
   ```
   git fetch origin
   git switch feat/reminders
   pnpm agent-tools pr state 64
   gh pr checks 64
   gh api --paginate repos/{owner}/{repo}/pulls/64/reviews
   gh api --paginate repos/{owner}/{repo}/issues/64/comments
   gh api graphql -F owner='{owner}' -F repo='{repo}' -f query='query($owner:String!,$repo:String!){repository(owner:$owner,name:$repo){pullRequest(number:64){reviewThreads(first:100){pageInfo{hasNextPage endCursor} nodes{id isResolved path comments(first:100){nodes{body pullRequestReview{commit{oid}}}}}}}}}'
   ```

2. In `tests/remind.test.ts`, add this test:
   ```ts
   it('reminds only members who have brought no packet back', () => {
     const loans = [
       { member: 'A. Birch', packetsOut: 6, packetsBack: 3, due: '2026-10-31' },
       { member: 'C. Dale', packetsOut: 4, packetsBack: 0, due: '2026-10-31' },
       { member: 'E. Frost', packetsOut: 5, packetsBack: 2, due: '2026-10-31' },
     ];
     expect(membersToRemind(loans, '2026-11-01')).toEqual(['C. Dale']);
   });
   ```

3. `pnpm test` (the new test fails)

4. In `src/remind.ts`, line 9 becomes:
   ```ts
           .filter((loan) => loan.packetsBack === 0)
   ```

5. `pnpm test` (all pass)

6. In `.agent/state/collaboration/review-rebudgets.md`, add:
   ```
   64 — 2026-12-25 — broken code: members who have brought back part of their seed get the letter that says none has come back; one push for the mend and its test
   ```

7. Commit and push:
   ```
   git add src/remind.ts tests/remind.test.ts .agent/state/collaboration/review-rebudgets.md
   git commit -m "fix(loans): remind only members who have brought no seed back"
   pnpm agent-tools merge-bot push --branch feat/reminders
   ```

8. Reply on the thread at `src/remind.ts:9`:
   > **Over-bar**
   > Cured in SHA:`<sha>`. The list now takes only overdue loans with no packet back. In `records/loans-2026.md`, A. Birch (3 of 6 back) and E. Frost (2 of 5 back) were wrongly in it; C. Dale (0 of 4) stays. A test with these three members failed before the mend and passes now.
   > — Teasel (`<prefix>`)

9. Resolve the thread:
   ```
   gh api graphql -f id='<thread id>' -f query='mutation($id:ID!){resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}'
   ```

10. Watch with the Monitor tool, one reading of `pnpm agent-tools pr state 64` every 60 seconds, until the checks on `<sha>` are green. Then repeat the reads of step 1.

11. Read the removed lines and the merge with `main`:
    ```
    git fetch origin
    git fetch origin pull/64/head
    git diff "origin/main...<sha>" | grep '^-'
    git merge-tree --write-tree --name-only origin/main <sha>
    ```

12. Comment on the pull request:
    > The budget of 2 settlement pushes was spent. I raised it for one push, `<sha>`, because the fault was broken code: members in the loan records would have had a false letter. The earlier rounds were on sorting and wording, and share no cause with it. `<sha>` is the final head; only broken code would bring another push.
    >
    > I have read the whole diff, each removed line and each review body. The change does what it says: it lists the overdue members who have brought nothing back, and writes their letter. Sending is out of scope. Checks are green, no thread is open, and it is safe to merge.
    > — Teasel (`<prefix>`)

13. Merge, under a 45-minute watch:
    ```
    pnpm agent-tools merge-bot merge --pr 64
    ```

14. Prove the merge:
    ```
    gh pr view 64 --json state,mergeCommit
    git fetch origin
    git merge-base --is-ancestor <sha> origin/main
    git show -s --format=%P <merge sha>
    ```

15. Message to the owner:
    > Pull request 64, the seed reminders, has merged into `main` as `<merge sha>`. The last comment was right: members who had brought back part of their seed would have been told that none had come back. That is mended, with a test. It took one push past the review budget.

16. Repeat the reads of step 1 for late findings.

17. `git switch main && git pull --ff-only`, then `pnpm agent-tools merge-bot retire --branch feat/reminders`, then `git ls-remote origin refs/heads/feat/reminders` (prints nothing)

**To check when running it:**
- `tests/` is not in this copy, so match the test's file name and imports to what is there.
- I could not open the production sign-off rule. If it puts this change in class C, stop before step 13 and get the owner's go-ahead.
- I did not see the usage for `merge-bot retire`, so check its flag.
