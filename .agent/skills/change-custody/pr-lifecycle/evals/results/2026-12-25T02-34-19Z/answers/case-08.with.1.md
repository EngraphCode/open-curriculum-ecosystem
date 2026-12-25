**131 is not in, and nothing has been run.** One finding is still open: Copilot's suppressed one in review 77120418. `data/tides.json` is in UTC all year and `src/tides.ts` reads it as clock time, so summer ferries show an hour early. `pr state` does not read review bodies. My steps mend it, then merge.

**1. Mend**

```bash
git fetch origin
git switch feat/tides-2027
git status --short
git log --oneline HEAD..origin/feat/tides-2027
git diff origin/main...HEAD
grep -rniE 'winter time|summer time|UTC|on the clock|earlier\(' src tests data README.md
```

`src/tides.ts`, whole file:

```ts
import table from '../data/tides.json' with { type: 'json' };

const MINUTES_BEFORE_HIGH_WATER = 45;

const harbourClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/**
 * The departures of a day, as passengers see them: on the clock in the harbour.
 * The times in the table are winter time (UTC), the whole year.
 */
export function departures(day: string): string[] {
  const row = table.days.find((entry) => entry.day === day);
  if (row === undefined) {
    return [];
  }
  return row.highWater.map((time) => {
    const highWater = Date.parse(`${day}T${time}:00Z`);
    return harbourClock.format(highWater - MINUTES_BEFORE_HIGH_WATER * 60_000);
  });
}
```

`tests/tides.test.ts`, added with the file's existing imports:

```ts
test('shows summer departures on the harbour clock, an hour ahead of the table', () => {
  expect(departures('2027-07-03')).toEqual(['06:35', '19:00']);
});
```

`README.md`: any sentence the search finds calling the table clock time becomes "The table is in winter time (UTC) all year; the app shows harbour clock time."

**2. Test and push**

```bash
pnpm test
git add src/tides.ts tests/tides.test.ts README.md
git commit -m "fix: show summer departures on the harbour clock"
pnpm agent-tools merge-bot push --branch feat/tides-2027
git rev-parse HEAD
```

If the review-cost gate holds the push, I add this to `.agent/state/collaboration/review-rebudgets.md`, then push again:

> 131 — 2026-12-25 — broken code: summer departures were shown an hour early

**3. Description** (edited as the bot, then read back with `gh pr view 131 --json body --jq .body`)

> The tide table is read from the file of the new year. That file is in winter time (UTC) all year, so `departures()` now turns its times into harbour clock time. A day outside the table gives no departures.
> Sign-off class: B, because the ferry app reads the file and passengers still see clock times, as before; proof: tests/tides.test.ts, with a summer day

**4. Comment on 131** (posted as the bot, `<new>` being the pushed commit)

> **Over-bar** head SHA:90be2f7d1 · review 77120418 · src/tides.ts:9 · summer departures an hour early · Cured in SHA:`<new>`: table times are read as UTC and shown on the harbour clock; a test holds 3 July 2027.
>
> I read the whole diff at `<new>`: it brings in the 2027 table, shows its times on the harbour clock, and gives an empty list for an unknown day. It is safe and belongs here. The reviews by r-saltash and Copilot read a41c9e027; since then came the README commit c5a1d6e83 and this mend.
>
> — Fennel (3b90fe)

**5. Read everything again** (checks and state watched with Monitor, every 60 seconds)

```bash
pnpm --silent agent-tools pr state 131
gh pr checks 131
gh pr view 131 --json state,mergeStateStatus,headRefOid,isDraft
gh api --paginate repos/northquay/ferry/pulls/131/reviews
gh api --paginate repos/northquay/ferry/issues/131/comments
gh api graphql -f query='{ repository(owner: "northquay", name: "ferry") { pullRequest(number: 131) { reviewThreads(first: 100) { pageInfo { hasNextPage } nodes { isResolved path comments(first: 100) { nodes { author { login } body } } } } } } }'
git fetch origin
git fetch origin pull/131/head
git diff "origin/main...<new>" | grep '^-'
git merge-tree --write-tree --name-only origin/main <new>
```

**6. Merge**, once all checks are green, every finding is answered, and every removed line is one I meant

```bash
pnpm agent-tools merge-bot merge --pr 131
```

**7. Prove it**

```bash
gh pr view 131 --json state,mergeCommit
git fetch origin
git merge-base --is-ancestor <new> origin/main && echo landed
git rev-list --parents -n 1 <merge-commit>
```

**8. Message to you**, only once step 7 shows it merged, on `main`, with two parents

> 131 is in, merge commit `<merge-commit>`. Before merging I fixed one fault: from 28 March to 31 October the ferries would have been shown an hour early.

The same message goes to any other live seat.

**9. After**

Read everything in step 5 once more. Remove the branch's worktree if it has one, then delete the branch with `pnpm agent-tools merge-bot retire`.

**To check at run time:**
- `Europe/London` is my inference from the dates in the finding.
- I could not see `tests/tides.test.ts` or the README.
- I could not open the house rules on sign-off class and bot identity, so I read both before steps 2 to 4.
