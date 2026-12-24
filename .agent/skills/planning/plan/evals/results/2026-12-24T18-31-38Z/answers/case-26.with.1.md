**1. Files** (all under `.agent/plans/tiers/`)

- `delivery-plans/no-waiting-1.md`: changes, and stays `live`.
  - Jobs 08 and 12 leave `stages` and pull request `#B`. The new job's `id` joins the second stage and `#B`.
  - Criteria `#c2` (fetched on the day) and `#c3` (back on the day) move out word for word, with their proofs. Intent now ends where the booked tool is fetched. A new "Settled here" records the split and that numbers 8 and 12 are not used again.
- `delivery-plans/no-waiting-2.md`: new, "Booked tools are fetched and come back on the day", written in full with `state: written`.
  - It serves `no-waiting` at `place: 2`, advances its `#c1`, and takes over the two criteria.
  - It has one stage and one pull request, both holding old jobs 08 and 12, with 08 as `midpoint`. It goes live only when `no-waiting-1` has ended.
- `work-plans/no-waiting-1-13.md`: new, "A member can book several tools for the same days in one go".
  - It has `number: 13`, serves `no-waiting-1`, and has `estimate_minutes: 8` and no ordering edge. It writes `src/bookings/form.ts` and a new `src/bookings/several.ts`, and has an `interface` edge to job 10, which shows the same form.
  - Its criterion is that one submission books every chosen tool for the same days. If one is taken, none is booked and the form names it. Tests of both cases are the proof, and fail first.
- `work-plans/no-waiting-1-08.md`: goes away, renamed `work-plans/no-waiting-2-01.md`. The `id` and content stay; `number` becomes 1 and `serves` names `no-waiting-2`.
- `work-plans/no-waiting-1-12.md`: goes away, renamed `work-plans/no-waiting-2-02.md`. The `id` and content stay; `number` becomes 2 and `serves` names `no-waiting-2`.

No other plan file changes. Before the commit, a Reviewer who neither planned nor built the work reviews the split and the move of the two criteria. A Coordinator who does not run this plan must then agree, and the owner is told. `pnpm agent-tools:plans` is run on the staged files.

**2. Where each job stands**

- 07: in `no-waiting-1`, in progress with implementer-7, untouched.
- 08: in `no-waiting-2` as its job 01, open; waits until that plan goes live.
- 09: in `no-waiting-1`, open, ready to give out.
- 10: in `no-waiting-1`, open, ready to give out.
- 11: in `no-waiting-1`, open, ready to give out.
- 12: in `no-waiting-2` as its job 02, open; waits until that plan goes live.
- New job: in `no-waiting-1` as job 13, open. Once the split is agreed and committed, it is given out first, beside 07.

**3. Reasons**

1. `no-waiting-1` already has twelve work plans, the ceiling. Ended jobs count, so a thirteenth cannot simply be added, however small.
2. Folding the new job into another would hide it: two jobs of eight minutes exceed the ten-minute limit.
3. The plan divides by meaning: making and changing bookings, and reminding members so that tools are fetched and returned on the day. Jobs 08 and 12 are the reminders.
4. The new job is about booking, so it belongs in the live plan. Only one delivery plan of a strategic plan may be live, so in `no-waiting-2` it would have to wait.
5. The two criteria follow the jobs that serve them. Each needs a month of figures, which would otherwise keep `no-waiting-1` open.
6. Neither 08 nor 12 has started, so no work is disturbed. The cost is that reminders come later.
7. `no-waiting-1` then has eleven work plans and `no-waiting-2` has two. That is the second of the three delivery plans that the strategic plan allows.
8. At most four agents run at once, so beside 07 there is room for 13 and two of 09, 10 and 11.
9. "All or none" is my choice, as the simplest rule for a member to understand; the meeting did not state one.
