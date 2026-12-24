**1. The plans that change, are new or go away**

All paths are under `.agent/plans/tiers/`. No plan is abandoned.

| Path | Change | Purpose |
| --- | --- | --- |
| `delivery-plans/no-waiting-1.md` | Changed: stays live at place 1. Lists 01 to 07, 09, 11 and the new job, 10 in all. 08, 10 and 12 leave `stages` and `pull_requests`. The new job joins the second stage, with a pull request `#D` of its own. | Members fetch a tool from a locker and put it back there without waiting at the desk, also after closing; the two-minute criterion stays word for word. |
| `delivery-plans/no-waiting-3.md` | New: written in full at place 2, `state: written`, one stage with `midpoint` at its second work plan. Has its own criterion, that members change a booking and the desk reads the day's bookings without anyone asking at the desk. | Bookings stay right up to the day, because members are reminded and can add a day, and the desk sees the whole day in one list. |
| `delivery-plans/no-waiting-2.md` | Changed: `place` goes from 2 to 3; still only named. | A broken tool is mended before it is lent again, as before. |
| `work-plans/no-waiting-1-13.md` | New: number 13, serves `no-waiting-1`, estimate 8 minutes, `state: written`. | A member puts a tool back into a locker after closing, and the loan ends there and then. |
| `work-plans/no-waiting-1-08.md` | Goes away: becomes `work-plans/no-waiting-3-01.md`, same `id`, new `serves` and `number`. | A message goes out the evening before a booking. |
| `work-plans/no-waiting-1-10.md` | Goes away: becomes `work-plans/no-waiting-3-02.md`, in the same way. | A member can add a day to a booking. |
| `work-plans/no-waiting-1-12.md` | Goes away: becomes `work-plans/no-waiting-3-03.md`, in the same way. | The desk sees the bookings of the day in one list. |

**2. Where each job then stands**

07: no-waiting-1.md
08: no-waiting-3.md
09: no-waiting-1.md
10: no-waiting-3.md
11: no-waiting-1.md
12: no-waiting-3.md
New job: no-waiting-1.md

**3. Reasons**

1. `no-waiting-1.md` already has 12 work plans, the strict limit. Ended ones count, so even eight minutes needs a split.
2. The split follows what the work is for: 07, 09, 11 and the new job make the lockers work without the desk; 08, 10 and 12 look after bookings.
3. Each half gives a result somebody can use by itself, and no job or criterion is lost.
4. The new job belongs in the live plan, whose title already promises returns. The lockers' state (03) and codes (05) have ended, so it can be given out now, this season.
5. Work that has ended or is in progress, 01 to 06, stays where it is. Only open jobs move.
6. One delivery plan may be live here at a time, so 08, 10 and 12 wait until `no-waiting-1.md` ends and its step back says to go on.
7. Bookings go before mending because their work plans are written, while who does the mending is still open. The name `no-waiting-2.md` stays; only its place changes.
8. That makes three delivery plans, within the appetite of four.
9. I could not see the work plans' files: before the commit, check their edges for any wait between the two halves, and run `pnpm agent-tools:plans`.
10. Somebody who wrote none of it reads the new work plan before it is given out, and `no-waiting-3.md` before it goes live.
