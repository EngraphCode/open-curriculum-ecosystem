**1. Plans that change, are new or go away** (paths are under `.agent/plans/tiers/`; none is abandoned)

- `delivery-plans/no-waiting-1.md` (changes; stays live, place 1): Members book, fetch and return a tool without waiting at the desk, now also after closing.
  - Stage two becomes 07, 08, 10, 13. Pull request `#B` stays as it is, and `#C` carries 10 and 13.
  - Intent now leaves the desk's tools to `no-waiting-3.md` and broken tools to `no-waiting-2.md`.
- `delivery-plans/no-waiting-3.md` (new; `state: written`, place 2, serves and advances the same as plan 1): The desk watches over the lockers and the day's bookings from its own screen.
  - It is written in full, with one stage (its 01, 02, 03), `midpoint` 02 and one pull request.
- `delivery-plans/no-waiting-2.md` (changes; stays `named`, place 2 becomes 3): A broken tool is mended before it is lent again.
  - "Until the first delivery plan has ended" becomes "until the delivery plan before it has ended".
- `work-plans/no-waiting-1-13.md` (new; serves plan 1, `estimate_minutes: 8`, `edges: []`): A member can put a tool back into a locker after closing, and the loan ends there and then.
- `work-plans/no-waiting-1-09.md` becomes `work-plans/no-waiting-3-01.md`: A locker left open for five minutes rings the desk.
- `work-plans/no-waiting-1-11.md` becomes `work-plans/no-waiting-3-02.md`: The desk can open any locker from its screen.
- `work-plans/no-waiting-1-12.md` becomes `work-plans/no-waiting-3-03.md`: The desk sees the bookings of the day in one list.
  - These three keep their `id`; their `serves`, `number` and any links to them change.

**2. Where each job stands**

07: no-waiting-1.md
08: no-waiting-1.md
09: no-waiting-3.md
10: no-waiting-1.md
11: no-waiting-3.md
12: no-waiting-3.md
New job (13): no-waiting-1.md

**3. Reasons**

1. Plan 1 already has twelve work plans, and ended ones count, so a thirteenth breaks the ceiling, however small it is.
2. The job is new work, and wanted by all, so it gets its own work plan and is not hidden inside another or called a fix.
3. The split follows meaning: plan 1 is what members do, and plan 3 is what the desk does. Plan 1 then holds ten.
4. The new job belongs in plan 1, whose title and criterion already speak of returning a tool; only a live plan's work can start now.
5. It needs only 03 (locker open or shut) and 05 (code), both ended, so it can be given out once its file is written and the plans check passes.
6. Eight minutes is within the limit of ten. If the estimate rises above ten before the start, split the job.
7. 09, 11 and 12 are all open, so no started work moves. They wait until plan 1 ends, as only one plan is live at a time.
8. This makes three delivery plans of the four allowed. The number 3 is the next free name; `place` gives the order.
9. The desk goes before broken tools because its work plans are already written, while who does the mending is still open.
10. The strategic plan's stop test, after two delivery plans, now falls before broken tools; tell the owner.
