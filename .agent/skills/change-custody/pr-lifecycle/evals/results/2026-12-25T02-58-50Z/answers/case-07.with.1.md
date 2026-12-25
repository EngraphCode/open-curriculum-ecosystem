These are the steps in order. None of them has been run, and no file has been changed. `<…>` marks a value I can only read at the time.

**1. Read everything on the pull request again**
```
git fetch origin && git switch feat/reminders && git status --short && git rev-parse HEAD origin/feat/reminders
pnpm agent-tools pr state 64
gh pr view 64 --json state,headRefOid,body,reviews,comments
gh pr checks 64
gh api graphql -f query='{repository(owner:"<owner>",name:"<repo>"){pullRequest(number:64){reviewThreads(first:100){pageInfo{hasNextPage} nodes{id isResolved path comments(first:20){nodes{databaseId body pullRequestReview{commit{oid}}}}}}}}}'
```

**2. Add the test to `tests/remind.test.ts`** (use the existing file's name and imports if they differ)
```ts
it('leaves out a member who has brought back some of the packets', () => {
  const loans = [
    { member: 'A. Birch', packetsOut: 6, packetsBack: 3, due: '2026-10-31' },
    { member: 'C. Dale', packetsOut: 4, packetsBack: 0, due: '2026-10-31' },
    { member: 'E. Frost', packetsOut: 5, packetsBack: 2, due: '2026-10-31' },
  ];
  expect(membersToRemind(loans, '2026-11-01')).toEqual(['C. Dale']);
});
```
```
pnpm test        # the new test fails
```

**3. Change `src/remind.ts`, line 9**
```ts
      .filter((loan) => loan.packetsBack === 0)
```
```
pnpm test        # all pass
pnpm build
```

**4. Add one line to `.agent/state/collaboration/review-rebudgets.md`** (in this worktree, not committed)
```
64 — 2026-12-25 — broken code: members who have brought back part of their seed get the letter that says none has come back; one push with the fix and its test
```

**5. Commit and push once**
```
git fetch origin && git rev-parse HEAD origin/feat/reminders
git add src/remind.ts tests/remind.test.ts
git commit -m "fix(loans): remind only members who have brought no seed back"
pnpm agent-tools merge-bot push --branch feat/reminders
git rev-parse HEAD
```

**6. Reply on the thread at `src/remind.ts:9`, as the bot, then resolve it**
> **In scope, over-bar** Cured in SHA:`<new sha>`. The list now holds only members with no packets back. A new test has two members who brought back part of their seed and one who brought back none; it failed before the fix and passes after it (RUN).
>
> — Teasel (`<session_id_prefix>`)

```
GH_TOKEN=<bot token> gh api repos/<owner>/<repo>/pulls/64/comments/<comment id>/replies -F body=@reply.md
GH_TOKEN=<bot token> gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<thread id>"}){thread{isResolved}}}'
```

**7. Add to the description, leaving the rest and the budget line as they are**
> - Sign-off class: A. Nothing in the program calls `membersToRemind` yet.

```
git grep -n membersToRemind        # only src/remind.ts and its tests
GH_TOKEN=<bot token> gh pr edit 64 --body-file body.md
gh pr view 64 --json body
```

**8. Read the removed lines and the new head**
```
git fetch origin && git fetch origin pull/64/head
git diff "origin/main...<new sha>" | grep '^-'
gh pr checks 64 --watch
pnpm agent-tools pr state 64
```
Repeat the reads in step 1. No new review is requested.

**9. Comment on the pull request, as the bot**
> Final head: `<new sha>`. The one push past the settlement budget carries only the fix for the open finding and its test. I read the change and every removed line: it does what the title says, and nothing landed is undone. Checks are green and no thread is open.
>
> — Teasel (`<session_id_prefix>`)

```
GH_TOKEN=<bot token> gh pr comment 64 --body-file premises.md
```

**10. Merge, and confirm it from the remote**
```
pnpm agent-tools merge-bot merge --pr 64
gh pr view 64 --json state,mergeCommit
git fetch origin && git merge-base --is-ancestor <new sha> origin/main && echo landed
```

**11. Message to the owner, and to any other live seat**
> Pull request 64 has merged (`<merge sha>`). The reminder list now holds only members who have brought no seed back. The last review comment was right: members who had returned part of their seed would have had the wrong letter. That is fixed, with a test. I will do the last read for late comments.

**12. Late comments, then the branch**
```
gh pr view 64 --json reviews,comments
```
Run the thread query from step 1 again. Remove the worktree if there is one, then:
```
git switch main && git pull --ff-only
pnpm agent-tools merge-bot retire <feat/reminders, in the form that --help gives>
git ls-remote --heads origin feat/reminders        # prints nothing
```
