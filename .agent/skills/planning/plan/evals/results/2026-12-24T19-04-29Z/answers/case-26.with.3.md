**1. Files that change** (under `.agent/plans/tiers/`)

- `delivery-plans/no-waiting-1.md`, **changes**:
  - It stays live, and its title and `id` stay the same. The `id`s of 08 and 12 leave stage 2 and pull request `#B`, and the new job's `id` goes into both.
  - Criteria `#c2` (booked tools are fetched on their day) and `#c3` (tools come back on time) move to the new delivery plan. Intent now ends at the member fetching the tool, and leaves the evening messages to that plan.
- `delivery-plans/no-waiting-2.md`, **new**:
  - "Members are reminded to fetch a tool and to bring it back". It is written in full, with `state: written`, `place: 2`, and `serves` and `advances` pointing to the same strategic plan and its `#c1`.
  - It takes over the two criteria word for word. It has one stage and one pull request, holding old 08 and 12, with old 08 as `midpoint`.
- `work-plans/no-waiting-1-13.md`, **new**:
  - "A member can book several tools for the same days in one go", with a new `id`, `number: 13`, `serves` plan 1, `estimate_minutes: 8`, and no `taken_by` yet. It writes `src/bookings/form.ts`; the Implementer confirms any other path before it is committed.
  - Its first proof is a failing test: one submission for three tools puts all three in the member's list. It has an `interface` edge to 10, which uses the same form, and no `ordering` edge.
  - Settled here: if one of the tools is taken, the whole booking is refused and that tool is named, in line with job 03's rule.
- `work-plans/no-waiting-1-08.md`, **goes away**: it is renamed `work-plans/no-waiting-2-01.md`. It keeps its `id` and content; only `number` (1) and `serves` (plan 2) change.
- `work-plans/no-waiting-1-12.md`, **goes away**: it is renamed `work-plans/no-waiting-2-02.md` in the same way, with `number: 2`.

The strategic plan and the files of 07, 09, 10 and 11 do not change.

**2. Where each job stands**

- 07: plan 1, stage 2, in progress with implementer-7, undisturbed.
- 08: plan 2, as its job 01; open, and waits until plan 2 goes live.
- 09: plan 1, stage 2, open and ready.
- 10: plan 1, stage 2, open and ready; shares the form with 13.
- 11: plan 1, stage 2, open and ready.
- 12: plan 2, as its job 02; open, and waits until plan 2 goes live.
- New job, 13: plan 1, stage 2, pull request `#B`; open, and can be given to an Implementer once these changes are committed.

**3. Reasons**

1. Plan 1 already has twelve jobs, the most allowed, and ended jobs count. A thirteenth means a split, however small the job is.
2. The split follows the subject: plan 1 is booking a tool, and plan 2 is reminding members. Jobs 08 and 12 are the two messages, and `#c2` and `#c3` are what they serve.
3. The new job is about booking, so it stays in plan 1, which then has eleven jobs.
4. Only one delivery plan of a strategic plan may be live. In plan 2 the new job would have to wait; in plan 1 it need not.
5. The cost is that both messages wait until plan 1 ends. Neither has been started, so no work is lost.
6. The strategic plan allows three delivery plans, and this is the second.
7. Eight minutes is within the ten allowed. The new job is numbered 13 because numbers are names and are not reused.
8. At most four jobs run at once: with 07 running, three of 09, 10, 11 and 13 can start. I would give out 13 first.
9. Before the commit, a Reviewer should check the split and that both criteria moved unchanged; then run `pnpm agent-tools:plans`. I have run nothing.
