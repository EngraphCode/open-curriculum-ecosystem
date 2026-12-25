PR 131 isn't in yet, and nothing below has been run. The first Copilot review (77120418) holds a suppressed finding that nobody answered, and it is correct: summer departures would show an hour early. I fix that before merging.

1. `git fetch origin && git switch feat/tides-2027 && git pull --ff-only`

2. Add to `tests/tides.test.ts`:
   ```ts
   it('gives summer departures on the harbour clock, one hour ahead of the table', () => {
     expect(departures('2027-07-03')).toEqual(['06:35', '19:00']);
   });
   ```

3. `pnpm test` (the new test must fail)

4. In `src/tides.ts`, replace everything below the import with:
   ```ts
   const harbourClock = new Intl.DateTimeFormat('sv-SE', {
     timeZone: 'Europe/London',
     dateStyle: 'short',
     timeStyle: 'short',
   });

   const MINUTES_BEFORE_HIGH_WATER = 45;

   /**
    * The departures of a day, as passengers see them on the harbour clock.
    * The times in the table are winter time (UTC) the whole year.
    */
   export function departures(day: string): string[] {
     if (!table.days.some((entry) => entry.day === day)) {
       return [];
     }
     return table.days
       .flatMap((entry) => entry.highWater.map((time) => Date.parse(`${entry.day}T${time}Z`)))
       .map((highWater) => harbourClock.format(highWater - MINUTES_BEFORE_HIGH_WATER * 60_000))
       .filter((departure) => departure.startsWith(day))
       .map((departure) => departure.slice(-5));
   }
   ```

5. `pnpm test && pnpm build` (both must pass)

6. `git add src/tides.ts tests/tides.test.ts`

7. `git commit -m "fix: show summer departures on the harbour clock"`

8. `git push origin feat/tides-2027`

9. Write `/tmp/body-131.md`:
   > The tide table is read from the file of the new year. Its times are winter time (UTC) all year, so `departures()` now turns them into the time on the harbour clock. A day outside the table gives no departures.
   >
   > Sign-off class: B, because the ferry app reads the file and passengers still see departures on the harbour clock, 45 minutes before high water; proof: tests/tides.test.ts

10. `gh pr edit 131 --body-file /tmp/body-131.md && gh pr view 131 --json body --jq .body`

11. Comment on PR 131, as the bot, with the SHA from step 7:
    > **Over-bar** · head SHA:90be2f7d1 · review 77120418 · src/tides.ts:9 · item 1 of 1 · Cured in SHA:`<sha>`: the table's winter times are shown on the harbour clock. RUN: the test for 3 July 2027 failed before the change and passes after it.
    >
    > — Fennel (3b90fe)

12. `gh pr checks 131 --watch`

13. Read all of these in full, and answer anything new before going on:
    - `gh api --paginate repos/northquay/ferry/pulls/131/reviews`
    - `gh api --paginate repos/northquay/ferry/issues/131/comments`
    - the `reviewThreads` query from `state-131.txt`

14. `git fetch origin && git fetch origin pull/131/head && git diff origin/main...FETCH_HEAD | grep '^-'` (read every line)

15. Comment on PR 131, as the bot:
    > I read the whole diff and every line it removes. It does what the description says, and it belongs in the ferry app.
    >
    > — Fennel (3b90fe)

16. `pnpm agent-tools pr state 131` (must read SETTLE-READY)

17. `pnpm agent-tools merge-bot merge --pr 131`

18. `gh pr view 131 --json state,mergeCommit` (must read MERGED)

19. Message to you, only once step 18 reads MERGED:
    > PR 131 is in: the ferry app now reads the 2027 tide table. Before merging I fixed a fault that would have shown every departure from 28 March to 31 October an hour early.

20. Repeat step 13 once, for late findings. Any real one goes on a new branch.

21. `pnpm agent-tools merge-bot retire` for `feat/tides-2027`, then `git ls-remote --heads origin feat/tides-2027` (must print nothing)

**To check when running:**
- I couldn't see `tests/tides.test.ts` or `package.json`, so the `it`/`expect` style and the `pnpm test` and `pnpm build` names are assumed.
- My skills don't give the branch argument for `retire`, or the command for posting a comment as the bot.
