**1. Files** (under `.agent/plans/tiers/`)

- `delivery-plans/no-waiting-1.md`: changes and stays `live`.
  - The ids of 08 and 12 leave stage two and pull request `#B`, and the new job's id joins both.
  - Criteria 2 (fetched on the day booked) and 3 (back on the day due) move out. Intent now covers making and changing bookings, and leaves reminders to the next plan.
- `delivery-plans/no-waiting-2.md`: new, "Members are reminded to fetch and return their tools", written in full.
  - It has `state: written`, `place: 2`, and serves and advances the same strategic plan and criterion as the first.
  - It takes over the two criteria word for word, and lists 08 and 12 in one stage (`midpoint`: 08) and one pull request.
  - An `ordering` edge to `no-waiting-1` keeps its jobs from showing as ready until that plan ends.
- `work-plans/no-waiting-1-13.md`: new, "A member can book several tools for the same days in one go".
  - It serves `no-waiting-1`, with `number: 13`, `estimate_minutes: 8`, and no `taken_by` yet. It writes `src/bookings/form.ts`, using the rule in `src/bookings/overlap.ts`.
  - Its criterion, with a failing test first: one form books every chosen tool for the same days. If one is taken, nothing is booked and that tool is named.
  - It has an `interface` edge to 10, which uses the same form.
- `work-plans/no-waiting-1-08.md`: goes away, renamed `work-plans/no-waiting-2-01.md`. It keeps its `id` and content; only `serves` and `number` (1) change.
- `work-plans/no-waiting-1-12.md`: goes away, renamed `work-plans/no-waiting-2-02.md` in the same way, with `number: 2`.

**2. Where each job stands**

- 07: in progress in `no-waiting-1`, file untouched. It was taken at 08:50 with an estimate of 8 minutes, so I check on it now. If it has run past ten, it finishes and gets a step back.
- 08: open, now job 01 of `no-waiting-2`; waits until `no-waiting-1` ends.
- 09: open in `no-waiting-1`, ready.
- 10: open in `no-waiting-1`, ready.
- 11: open in `no-waiting-1`, ready.
- 12: open, now job 02 of `no-waiting-2`; waits until `no-waiting-1` ends.
- New job: open in `no-waiting-1` as 13. It can go to an Implementer once the split is reviewed and committed, and I give it out first.

**3. Reasons**

1. `no-waiting-1` already has twelve jobs, the strict ceiling. Ended ones count, so a short job cannot simply be added.
2. The plan covers two subjects: making and changing bookings, and reminding members to keep them. I split it there.
3. 08 and 12 are the reminders, neither has started, and criteria 2 and 3 are what they serve. The new job is about making a booking.
4. `no-waiting-1` then has eleven jobs. The new one is 13 because numbers are names and are not reused.
5. Putting the new job alone in a second plan would delay it: only one plan per strategic plan is live, and criteria 2 and 3 each need a month of measurement.
6. The cost is that reminders wait for `no-waiting-1` to end. This uses two of the three delivery plans allowed.
7. Before the commit, a Reviewer who neither planned nor built this checks the split and that both criteria moved unchanged. The owner is told.
8. At most four jobs run at once: with 07 running, 13 and two of 09, 10 and 11 can start.
9. "All or nothing" when one tool is taken is my choice, not the meeting's. The owner should confirm it before 13 is given out.
