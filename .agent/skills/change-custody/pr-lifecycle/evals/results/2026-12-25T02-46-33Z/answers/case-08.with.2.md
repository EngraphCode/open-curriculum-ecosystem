PR 131 is not in, and nothing has been run. An unanswered finding in review 77120418 is correct: from 28 March to 31 October, ferries would show an hour early. The steps mend that first, then merge.

**1. Read what `checkout/` lacks**
```bash
git fetch origin && git switch feat/tides-2027 && git status --short
gh api --paginate repos/northquay/ferry/issues/131/comments
git grep -n "earlier"
git grep -niE "winter|summer|clock|UTC" -- README.md src tests
```

**2. `tests/tides.test.ts`: add, and import `departureOnClock`**
```ts
test('shows summer departures in summer time', () => {
  expect(departures('2027-07-03')).toEqual(['06:35', '19:00']);
});

test.each([
  ['2027-01-03', '06:20', '05:35'],
  ['2027-03-27', '12:00', '11:15'],
  ['2027-03-28', '12:00', '12:15'],
  ['2027-10-30', '12:00', '12:15'],
  ['2027-10-31', '12:00', '11:15'],
])('on %s high water at %s UTC gives a departure at %s', (day, time, shown) => {
  expect(departureOnClock(day, time)).toBe(shown);
});
```
```bash
pnpm test tests/tides.test.ts   # red
```

**3. `src/tides.ts`: replace from the doc comment down.** Remove `earlier` if step 1 shows no other use.
```ts
const harbourClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** The clock time in the harbour, 45 minutes before a high water given in UTC. */
export function departureOnClock(day: string, highWater: string): string {
  const instant = Date.parse(`${day}T${highWater}:00Z`) - 45 * 60_000;
  return harbourClock.format(instant);
}

/**
 * The departures of a day, as passengers see them: on the clock in the harbour.
 * The times in the table are UTC, the whole year.
 */
export function departures(day: string): string[] {
  const row = table.days.find((entry) => entry.day === day);
  if (row === undefined) {
    return [];
  }
  return row.highWater.map((time) => departureOnClock(day, time));
}
```
In `README.md`, correct any line from step 1 that calls the table's times clock times.

**4. Test, commit, push**
```bash
pnpm test tests/tides.test.ts   # green
git add src/tides.ts tests/tides.test.ts README.md
git commit -m "fix: show departures in summer time when the clocks are forward"
pnpm agent-tools merge-bot push --branch feat/tides-2027
git rev-parse HEAD   # <sha>
```

**5. Description: write `/tmp/131-body.md`, publish, read back**
```text
The tide table is read from the file of the new year. Its times are UTC all year, so departures are converted to the clock in the harbour, summer time included. A day outside the table gives no departures.
Sign-off class: B, because the ferry app reads the file and passengers still see clock times; proof: tests/tides.test.ts
```
```bash
gh pr edit 131 --body-file /tmp/131-body.md
gh pr view 131 --json body --jq .body
```

**6. Read every removed line; stop if one is not meant**
```bash
git fetch origin && git fetch origin pull/131/head
git diff "origin/main...<sha>" | grep '^-'
```

**7. Comment on the PR: write `/tmp/131-comment.md`, post**
```text
**Over-bar** head SHA:<sha> · review 77120418 · src/tides.ts:9 · summer departures shown an hour early · Cured in SHA:<sha>: the table's UTC times are converted to Europe/London; tests cover a summer day and both clock changes, and failed before the mend.

I read the whole diff and every line it removes. It reads the 2027 table, shows departures on the harbour clock and gives none for an unknown day. It is safe and belongs here. The approval and the last Copilot review read a41c9e027; the README commit and this mend came after.

— Fennel (3b90fe)
```
```bash
gh pr comment 131 --body-file /tmp/131-comment.md
```

**8. Watch with Monitor, every 60 seconds, until the checks on `<sha>` end. Then read everything again.** Any new finding is settled before step 9.
```bash
pnpm --silent agent-tools pr state 131
gh pr checks 131
gh pr view 131 --json state,isDraft,mergeStateStatus,headRefOid
gh api --paginate repos/northquay/ferry/pulls/131/reviews
gh api --paginate repos/northquay/ferry/issues/131/comments
gh api graphql -f query='{ repository(owner: "northquay", name: "ferry") { pullRequest(number: 131) { reviewThreads(first: 100) { pageInfo { hasNextPage } nodes { isResolved path comments(first: 20) { nodes { author { login } body } } } } } } }'
```

**9. Merge, under a 45-minute watch**
```bash
pnpm agent-tools merge-bot merge --pr 131
```

**10. Prove it**
```bash
gh pr view 131 --json state,mergeCommit
git fetch origin
git merge-base --is-ancestor <sha> origin/main && echo in
git rev-list --parents -n 1 <merge-sha>   # two parents
```

**11. Message to you, only once step 10 holds**
> PR 131 is in: merge commit `<merge-sha>` on `main`. Before merging I fixed a fault that would have shown summer ferries an hour early.

**12. Afterwards**
- Send the same message to any other live seat.
- Repeat the step 8 readings once. A late finding gets a new branch and its own PR.
- Remove the worktree, if there is one, then retire `feat/tides-2027` with `merge-bot retire`.
