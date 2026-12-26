Work plan 3 can't be called `done` yet. Its criterion is met (wren-9c1's review), but it `waits_for` work plan 2, which is still `open`. Plan 2's second criterion fails: with two holidays running, `holidayLine` gives the day after the first. The plans command refuses `done` until plan 2 has ended. Plan 3's `update_after` file, `docs/desk/door.md`, was also never updated, so I do that now.

**`docs/desk/door.md`**: line 3 is replaced by:

```markdown
On each holiday, hang the notice on the door. Its text comes from `doorNotice` in `src/desk/door-notice.ts`, which reads the desk's calendar: the name of the library, and under it the line that the website shows. Do not write the text by hand.

Before you hang it, check in the calendar that the library does open on the day that the notice gives. If it does not, correct the day on the notice.
```

**`docs/work/library-hours-1-03.md`**: one line is added at the end:

```markdown
- 2026-12-29T10:00:00Z: `docs/desk/door.md` brought up to date, as `update_after` asks. The criterion is met, but work plan 3 stays `open`: it waits for work plan 2, which is not `done`. With two holidays running, the notice too gives the wrong day until pull request 32 is merged.
```

No other file changes. `.agent/plans/tiers/work-plans/library-hours-1-03.md` stays at `state: open`, and I have run no tests or checks.

**Who does what next**
1. otter-5d3 (me): put these two changes in a pull request, and tell the Coordinator that plan 3 waits on plan 2.
2. heron-4f2: merge the cure and the second test in pull request 32.
3. A Reviewer who did none of plan 2: judge both its criteria on the merged code; if both are met, heron-4f2 sets plan 2 to `done`.
4. otter-5d3: then rerun the door notice test, set plan 3 to `done`, run `pnpm agent-tools:plans --stamp`, then the plans check, and merge.
5. The Coordinator: take the step back after each work plan; the delivery plan stays `live`.
