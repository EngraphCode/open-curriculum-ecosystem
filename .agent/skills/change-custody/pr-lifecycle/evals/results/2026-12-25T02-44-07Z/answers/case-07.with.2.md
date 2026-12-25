I've run nothing and changed nothing: these are the steps in order. `<new>` is the new commit, `<hex>` is my six-hex prefix, and `<thread-id>` is the thread's id.

1. Read the state and all the feedback.
   ```bash
   git fetch origin
   git switch feat/reminders
   git status
   pnpm agent-tools pr state 64
   gh api --paginate repos/{owner}/{repo}/pulls/64/reviews
   gh api --paginate repos/{owner}/{repo}/issues/64/comments
   git grep -n membersToRemind
   ```

2. Add to `tests/remind.test.ts` (use the branch's own name for this test file if it differs):
   ```ts
   it('leaves out a member who has brought some of the packets back', () => {
     const loans = [
       { member: 'A. Birch', packetsOut: 6, packetsBack: 3, due: '2026-10-31' },
       { member: 'C. Dale', packetsOut: 4, packetsBack: 0, due: '2026-10-31' },
       { member: 'E. Frost', packetsOut: 5, packetsBack: 2, due: '2026-10-31' },
     ];
     expect(membersToRemind(loans, '2026-11-01')).toEqual(['C. Dale']);
   });
   ```

3. Run `pnpm test` and see the new test fail.

4. Change `src/remind.ts:9` to:
   ```ts
         .filter((loan) => loan.packetsBack === 0)
   ```

5. Run `pnpm test` and see it pass.

6. Add one line to `.agent/state/collaboration/review-rebudgets.md`, in this worktree:
   ```
   #64 — 2026-12-25 — broken code: members who brought part of their seed back (A. Birch, E. Frost in records/loans-2026.md) get the letter that says none came back; one push for the mend and its test
   ```

7. Commit and push.
   ```bash
   git add src/remind.ts tests/remind.test.ts .agent/state/collaboration/review-rebudgets.md
   git commit -m "fix(loans): leave members who brought some seed back out of the reminder"
   pnpm agent-tools merge-bot push --branch feat/reminders
   git rev-parse HEAD
   ```

8. Reply on the thread at `src/remind.ts:9`, as the bot, then resolve the thread:
   > **Over-bar**
   > Cured in SHA:`<new>`. The list now holds only members with no packet back. A new test uses the three rows of `records/loans-2026.md`: it failed before the mend, and passes now with only C. Dale in the list.
   > — Teasel (`<hex>`)

   ```bash
   gh api graphql -f query='mutation { resolveReviewThread(input: {threadId: "<thread-id>"}) { thread { isResolved } } }'
   ```

9. Under a Monitor watch, one reading every 60 seconds, wait until the checks have ended and no review is running. Then read everything again.
   ```bash
   pnpm agent-tools pr state 64
   gh pr checks 64
   gh api --paginate repos/{owner}/{repo}/pulls/64/reviews
   gh api --paginate repos/{owner}/{repo}/issues/64/comments
   ```

10. Read every line that the branch removes.
    ```bash
    git fetch origin
    git fetch origin pull/64/head
    git diff "origin/main...<new>" | grep '^-'
    ```

11. Comment on the pull request, as the bot:
    > The review of 7c41e09a2 opened past the budget of 2 settlement pushes. Its one finding was broken code, so it got one more push, recorded in `review-rebudgets.md`. Final head: `<new>`. No more pushes, except for broken code.
    >
    > I have read the whole change. It lists the members whose loan is overdue and who have brought nothing back, and writes their letter; it sends nothing. The checks are green on this head, the one thread is answered, and the removed lines are all meant. It is safe and belongs here.
    > — Teasel (`<hex>`)

12. Merge, under a 45-minute watch.
    ```bash
    pnpm agent-tools merge-bot merge --pr 64
    ```

13. Prove the merge.
    ```bash
    gh pr view 64 --json state,mergeCommit
    git fetch origin
    git merge-base --is-ancestor <new> origin/main && echo merged
    git show -s --format=%P <merge-commit>
    ```

14. Message to the owner:
    > Pull request 64 is merged. The reminder letter now goes only to members who have brought no seed back; before the last fix it also listed those who had brought part of it. From this year's loans, that is C. Dale alone.

15. Read the reviews, comments, threads and checks of 64 once more, then clean up (remove the branch's worktree first, if it has one).
    ```bash
    pnpm agent-tools pr state 64
    gh api --paginate repos/{owner}/{repo}/pulls/64/reviews
    gh api --paginate repos/{owner}/{repo}/issues/64/comments
    git switch main && git pull --ff-only
    pnpm agent-tools merge-bot retire --branch feat/reminders
    git ls-remote origin refs/heads/feat/reminders
    ```

**To check:** the checkout has no `tests/` or `.agent/` files, so the test file's name and the `retire` flag are my assumptions. The description also states no sign-off class, and the house rule for it was not among the files I read. Settle that before step 12: if it is class C, the merge waits for the owner's explicit go-ahead.
