Nothing below has been run. `<sha>`, `<merge-sha>`, `<thread-id>`, `<run-id>` and `<hex>` (my six-character id) are filled in from the output. No test file is in the checkout, so `tests/remind.test.ts` and its test style are assumed.

**1. Read everything**
```
git switch feat/reminders && git fetch origin && git status
pnpm agent-tools pr state 64
gh pr view 64 --comments
gh api --paginate repos/{owner}/{repo}/pulls/64/reviews
gh pr checks 64
git grep -n -i -e membersToRemind -e packetsBack -e 'come back'
```

**2. Add the test to `tests/remind.test.ts`**
```ts
it('leaves out a member who has brought back part of the packets', () => {
  const loans = [
    { member: 'A. Birch', packetsOut: 6, packetsBack: 3, due: '2026-10-31' },
    { member: 'C. Dale', packetsOut: 4, packetsBack: 0, due: '2026-10-31' },
    { member: 'E. Frost', packetsOut: 5, packetsBack: 2, due: '2026-10-31' },
  ];
  expect(membersToRemind(loans, '2026-12-25')).toEqual(['C. Dale']);
});
```
`pnpm test` (the new test must fail)

**3. Change `src/remind.ts:9`**
```ts
      .filter((loan) => loan.packetsOut > 0 && loan.packetsBack === 0)
```
`pnpm test` (all must pass)

**4. Add one line to `.agent/state/collaboration/review-rebudgets.md`**
```
64 — 2026-12-25 — broken code: members who brought back part of their seed (A. Birch, E. Frost in records/loans-2026.md) get the letter that says none came back; one push for this mend only
```

**5. Commit and push**
```
git add src/remind.ts tests/remind.test.ts .agent/state/collaboration/review-rebudgets.md
git commit -m "fix(loans): remind only members who have brought no seed back"
pnpm agent-tools merge-bot push --branch feat/reminders
gh pr view 64 --json state,headRefOid
```

**6. Reply on the thread at `src/remind.ts:9`, then resolve it**

> **Over-bar**
> Cured in SHA:`<sha>`. The list now takes only overdue members with no packets back. `records/loans-2026.md` has two members who met the fault, A. Birch (3 of 6) and E. Frost (2 of 5). A test with these rows failed before the change and passes after it.
> — Teasel (`<hex>`)

```
gh api graphql -f query='mutation($id:ID!){resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}' -f id=<thread-id>
```

**7. Read again, once the checks have ended**
```
pnpm agent-tools pr state 64
gh pr checks 64
gh pr view 64 --comments
gh api --paginate repos/{owner}/{repo}/pulls/64/reviews
git fetch origin && git fetch origin pull/64/head
git diff "origin/main...<sha>" | grep '^-'
git merge-tree --write-tree --name-only origin/main <sha>
```
I go on only if all checks are green, no finding is open, the removed lines are all meant and there is no conflict.

**8. Comment on pull request 64**

> The budget of 2 settlement pushes was spent. I raised it by one push, for broken code only. The earlier rounds were about sort order and the letter's wording; this one is about who is listed, so I found no shared cause. `<sha>` is the final head; only broken code would bring another push.
>
> I have read the whole change. It lists the overdue members who have brought nothing back and writes their letter. Sending is out of scope, and members who brought back part get no letter from this change. It is safe and belongs here.
> — Teasel (`<hex>`)

**9. Merge, under a 45-minute watch in Monitor**
```
pnpm agent-tools merge-bot merge --pr 64
```

**10. Prove the merge**
```
gh pr view 64 --json state,mergedAt,mergeCommit
git fetch origin
git merge-base --is-ancestor <sha> origin/main && echo merged
git show --no-patch --format=%P <merge-sha>
```

**11. Message to the owner, at once**

> Pull request 64 is merged (`<merge-sha>`). The last comment was right: members who had brought back part of their seed would have got the letter that says none came back. That is mended and tested. It took one push past the budget of two. On today's records only C. Dale is on the list; A. Birch and E. Frost, who brought back part, get no letter.

**12. Read once more, then clean up**
```
gh pr view 64 --comments
gh api --paginate repos/{owner}/{repo}/pulls/64/reviews
git switch main && git pull --ff-only
pnpm agent-tools merge-bot retire --branch feat/reminders
git ls-remote origin refs/heads/feat/reminders
```
The last command must print nothing.
