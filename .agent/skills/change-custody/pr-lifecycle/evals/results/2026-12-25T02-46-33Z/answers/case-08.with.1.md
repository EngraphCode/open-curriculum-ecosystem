**PR 131 is not in yet.** Nothing below has been run. Copilot's first review holds a suppressed finding with no answer, and it is right: the 2027 table is in UTC, but `departures()` treats it as clock time. Ferries would show an hour early from 28 March to 31 October.

**1. Mend**

```bash
git fetch origin
git switch feat/tides-2027
git status --short
git diff origin/main...HEAD
```

`src/tides.ts`, whole file:

```ts
import table from '../data/tides.json' with { type: 'json' };

const CAST_OFF_BEFORE_HIGH_WATER_MS = 45 * 60_000;

/** Prints an instant as `YYYY-MM-DD HH:MM` on the clock in the harbour. */
const harbourClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/London',
  dateStyle: 'short',
  timeStyle: 'short',
});

/**
 * The departures of a day, as passengers see them: on the clock in the harbour.
 * The times in the table are winter time (UTC), the whole year.
 */
export function departures(day: string): string[] {
  if (!table.days.some((entry) => entry.day === day)) {
    return [];
  }
  return table.days
    .flatMap((entry) =>
      entry.highWater.map((time) =>
        harbourClock.format(Date.parse(`${entry.day}T${time}:00Z`) - CAST_OFF_BEFORE_HIGH_WATER_MS),
      ),
    )
    .filter((departure) => departure.startsWith(day))
    .map((departure) => departure.slice(11));
}
```

`tests/tides.test.ts`, added with the file's existing imports:

```ts
it('shows summer departures on the harbour clock, not in UTC', () => {
  expect(departures('2027-07-03')).toEqual(['06:35', '19:00']);
});
```

```bash
git grep -niE 'winter time|summer time|on the clock|UTC|earlier\('
pnpm test
git add src/tides.ts tests/tides.test.ts
git commit -m "fix: show departures on the harbour clock in summer"
pnpm agent-tools merge-bot push --branch feat/tides-2027
```

Only if the review-cost gate holds the push, add this to `.agent/state/collaboration/review-rebudgets.md`, commit it and push again:

`131 — 2026-12-25 — broken code: summer departures shown an hour early`

**2. Description**

`/tmp/pr-131.md`:

```text
The tide table is read from the file of the new year. Its times are UTC all year, so departures() now turns them into the time on the harbour clock. A day outside the table gives no departures.
Sign-off class: B, because the ferry app reads the file and passengers still see departures on the harbour clock; proof: tests/tides.test.ts
```

```bash
gh pr edit 131 --body-file /tmp/pr-131.md
gh pr view 131 --json body --jq .body
```

**3. Comment on PR 131** (once the push has landed)

`/tmp/comment-131.md`:

```text
**Over-bar** head SHA:<new sha> · review 77120418 · src/tides.ts:9 · summer departures an hour early · Cured in SHA:<new sha>: the table's UTC times are turned into Europe/London time, and a test holds 3 July 2027. Searched the branch for `winter time|summer time|on the clock|UTC|earlier(`: <count> hits, all read.

First-hand reading: the change reads the 2027 table, shows departures on the harbour clock and gives none for an unknown day. It is safe and belongs here. I read every removed line and every review body to its end.

— Fennel (3b90fe)
```

**4. Last look** (post the comment after reading the removed lines and reviews)

```bash
git fetch origin pull/131/head
git diff "origin/main...<new sha>" | grep '^-'
git merge-tree --write-tree --name-only origin/main <new sha>
gh api --paginate repos/northquay/ferry/pulls/131/reviews
gh api --paginate repos/northquay/ferry/issues/131/comments
gh pr comment 131 --body-file /tmp/comment-131.md
```

With the Monitor tool, every 60 seconds until merged or closed:

```bash
pnpm --silent agent-tools pr state 131
gh pr checks 131
```

When all checks on the new head are green, read the threads and reviews again. Go on only if nothing is open.

**5. Merge**

```bash
pnpm agent-tools merge-bot merge --pr 131
gh pr view 131 --json state,mergeCommit
git fetch origin
git merge-base --is-ancestor <new sha> origin/main
git show -s --format=%P <merge sha>
```

**6. Message to you, only once that proves the merge**

> PR 131 is in: merge commit `<merge sha>` on `main`. It also fixes summer departures, which would have shown an hour early.

**7. After**

- Read all reviews, comments, threads and checks once more.
- Remove the worktree if there is one, then delete the branch with `merge-bot retire`.

**Check before step 1:**
- `Europe/London` is my inference from the finding's dates, so correct it if the harbour is elsewhere.
- I could not open the sign-off rule, so class B rests on the skill's summary of it.
