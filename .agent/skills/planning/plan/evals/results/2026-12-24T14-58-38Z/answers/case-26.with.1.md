**1. Files**

All of this goes in one commit, after a Reviewer who did not plan it has read the split and `pnpm agent-tools:plans` passes. Paths are under `.agent/plans/tiers/`.

- `delivery-plans/no-waiting-1.md`: **changes**, stays `live`.
  - The ids of 08 and 12 leave stage 2 and pull request `#B`, and the new job's id joins both. That makes eleven work plans.
  - Criteria `#c2` (booked tools are fetched on their day) and `#c3` (tools come back on time) move to the new delivery plan word for word, with their proofs. Intent says that the evening messages are left to that plan.
- `delivery-plans/no-waiting-2.md`: **new**, "Members are reminded of a booking and of a tool that is due back".
  - It is written in full: `state: written`, `place: 2`, new work, serving `no-waiting` and advancing its `#c1`. It holds the two moved criteria, numbered `#c1` and `#c2` here.
  - It has one stage and one pull request `#A` (`tool-library`, ordinary risk), both listing the two message jobs. The first of them is the `midpoint`, and `edges: []`.
  - Its reviews, briefing role and checkpoint are as in the first plan. Riskiest assumption: that members are late because they forget, which its first job tests.
- `work-plans/no-waiting-1-13.md`: **new**, "A member can book several tools for the same days in one go".
  - It has a new id, `number: 13`, serves `no-waiting-1`, `edges: []`, `estimate_minutes: 8`, and no `taken_by`. It writes `src/bookings/form.ts` in `tool-library`, and its inputs are that form and `src/bookings/overlap.ts`.
  - Criterion 1: one sending of the form books every chosen tool for the same days. Criterion 2: if one tool is not free, the form names it and books none. A failing test for each comes first.
- `work-plans/no-waiting-1-08.md`: **goes away**, renamed to `work-plans/no-waiting-2-01.md`. It keeps its `id` and text; `number` becomes 1 and `serves` the new delivery plan.
- `work-plans/no-waiting-1-12.md`: **goes away**, renamed to `work-plans/no-waiting-2-02.md` in the same way, with `number: 2`.

**2. Where each job stands**

- 07, cancel a booking: in progress with implementer-7 in `no-waiting-1`, untouched.
- 08, message before a booking: open, now job 01 of `no-waiting-2`; starts when that plan goes live.
- 09, add a day: open in `no-waiting-1`, can be given out now.
- 10, desk books by telephone: open in `no-waiting-1`, can be given out now.
- 11, tool in repair: open in `no-waiting-1`, can be given out now.
- 12, message before a tool is due back: open, now job 02 of `no-waiting-2`; starts when that plan goes live.
- New, several tools in one go: open as job 13 of `no-waiting-1`; can be given to an Implementer once the commit is in.

**3. Reasons**

1. `no-waiting-1` already has twelve work plans, the strict ceiling. Ended jobs count, so a thirteenth cannot simply be added, however short it is.
2. Folding the job into another would hide a separate result and break the ten-minute limit (8 + 8).
3. The plan therefore splits by concept: making and changing bookings stays, and reminding members moves. The new job is about booking.
4. The two criteria move because they rest mainly on the messages. They are not loosened, but because they leave a live plan, a Coordinator who does not run it should also agree, and the owner be told.
5. Only one delivery plan per strategic plan may be live, so the messages wait until `no-waiting-1` ends. Its remaining criterion needs twenty timed visits, not a month of figures, so that wait should be shorter.
6. The appetite is three delivery plans and this is the second, so `no-waiting.md` does not change.
7. Eight minutes is the Implementer's figure. `src/` is not in this checkout, so I could not check it or the paths; if it comes to over ten, split the job before it starts.
8. "Book none if one is not free" is my choice, as the simplest rule; the members' meeting can change it.
9. At most four run at once: 07 and any three of 09, 10, 11 and 13.
