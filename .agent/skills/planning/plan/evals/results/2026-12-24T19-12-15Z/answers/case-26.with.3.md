**1. Files** (all under `.agent/plans/tiers/`, all in one commit)

- `delivery-plans/no-waiting-1.md`: **changes**, and stays `live`.
  - In stage two and in pull request `#B`, the ids of 08 and 12 come out and the new job's id goes in, which leaves eleven work plans.
  - Criteria `#c2` (fetched on the day) and `#c3` (back on the day due) move out word for word. `#c1` stays, and Intent now leaves the evening messages to `no-waiting-2`.
- `delivery-plans/no-waiting-2.md`: **new**, "Members are reminded to fetch and return their tools", with a fresh `uuidgen` id.
  - It is written in full from the template: `state: written`, `place: 2`, `kind: new work`, `edges: []`, and it serves and advances the same strategic plan and criterion as `no-waiting-1`.
  - It takes the two moved criteria, renumbered `#c1` and `#c2`. It has one stage with the two message jobs, `midpoint` set to the first of them, and one pull request `#A` of ordinary risk.
  - Its riskiest assumption is that a member who gets a message acts on it, which its first work plan tests.
- `work-plans/no-waiting-1-13.md`: **new**, "A member can book several tools for the same days in one go", with a fresh `uuidgen` id.
  - It has `number: 13`, serves `no-waiting-1`, and has `estimate_minutes: 8`. The test that fails first: one sending of the form with three tools puts three bookings in the member's list.
  - It writes `src/bookings/form.ts`, reads `src/bookings/overlap.ts`, and has an `interface` edge to job 10, which shows the same form.
  - Under "Settled here": if one tool is taken on those days, nothing is booked and the form names that tool, so that no member gets half a set unawares.
- `work-plans/no-waiting-1-08.md`: **goes away**, renamed to `work-plans/no-waiting-2-01.md`. It keeps its `id` and text; only `serves` (the new plan) and `number: 1` change.
- `work-plans/no-waiting-1-12.md`: **goes away**, renamed to `work-plans/no-waiting-2-02.md`. It keeps its `id` and text; only `serves` (the new plan) and `number: 2` change.

**2. Where each job stands**

- 07: in progress in `no-waiting-1`, still with implementer-7; its file is untouched.
- 08: open, now `no-waiting-2-01`; it waits until `no-waiting-2` goes live.
- 09: open in `no-waiting-1`, unchanged, can be given out.
- 10: open in `no-waiting-1`, unchanged, can be given out.
- 11: open in `no-waiting-1`, unchanged, can be given out.
- 12: open, now `no-waiting-2-02`; it waits until `no-waiting-2` goes live.
- New job: open, `no-waiting-1-13`, can be given to an Implementer once this commit passes review and the check below.

**3. Reasons**

1. `no-waiting-1` already has twelve work plans, the strict ceiling, and ended ones count. I found no job that is there twice or serves nothing, so the plan is split.
2. The split is by subject: making and changing bookings stays, and reminding members goes. 08 and 12 are the only message jobs, and neither has started.
3. The new job stays in the live plan because it is wanted this season. Only one delivery plan per strategic plan may be live, so in `no-waiting-2` it would wait.
4. The cost is that both messages wait until `no-waiting-1` ends. Their criteria go with them, or `no-waiting-1` could not end without them.
5. Two delivery plans are within the strategic plan's appetite of three. Eight minutes is within the ten allowed, and 13 is the next free number.
6. Before the commit, a Reviewer who wrote none of this checks the split and the moved criteria; then stage it all and run `pnpm agent-tools:plans`. Tell the owner about the split.
7. The source is not here to read: `form.ts` comes from job 10's Inputs, so the Implementer confirms it before starting. At most four agents run at once, 07's included.
8. 07 was taken at 08:50, fifteen minutes ago. If it has passed ten minutes of work, implementer-7 finishes what is in hand and you hold a step back.
