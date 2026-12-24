**1. Plans that change, are new or go away**

All paths are under `.agent/plans/tiers/`. The work-plan paths are inferred from the naming rule, since those files are not copied here.

Changed:
- `delivery-plans/no-waiting-1.md` (stays live, place 1): members fetch and return a tool without waiting at the desk, now also after closing. Jobs 09, 11 and 12 leave `stages` and `pull_requests`. The new job joins the second stage and pull request `#C`, beside job 10. Intent says that the desk's own tools are left to `no-waiting-3.md`.
- `delivery-plans/no-waiting-2.md` (stays named, keeps its file name): a broken tool is mended before it is lent again. `place` goes from 2 to 3, and its summary now says that it waits for both plans before it.

New:
- `delivery-plans/no-waiting-3.md` (`state: written`, place 2, serves `no-waiting.md`, advances its `#c1`): the desk sees the day's bookings, and watches and opens the lockers, from its own screen.
- `work-plans/no-waiting-1-13.md` (estimate 8 minutes): a member puts a tool back into a locker after the library has closed, and the loan ends there and then.

Moved, each keeping its `id`, with new `serves`, `number` and file name; the old path goes away:
- `work-plans/no-waiting-1-09.md` becomes `work-plans/no-waiting-3-01.md`: a locker left open for five minutes rings the desk.
- `work-plans/no-waiting-1-11.md` becomes `work-plans/no-waiting-3-02.md`: the desk can open any locker from its screen.
- `work-plans/no-waiting-1-12.md` becomes `work-plans/no-waiting-3-03.md`: the desk sees the bookings of the day in one list.

**2. Where each job then stands**

07: no-waiting-1.md
08: no-waiting-1.md
09: no-waiting-3.md
10: no-waiting-1.md
11: no-waiting-3.md
12: no-waiting-3.md
New job: no-waiting-1.md

**3. Reasons**

1. `no-waiting-1.md` already has twelve work plans, the limit. Ended ones count, so eight minutes does not buy a thirteenth place.
2. The job lets members do something new, so it is a feature and not a fix. It needs a work plan of its own, not a place inside another job.
3. A plan over the limit is split by meaning: what members do stays, and what the desk does (09, 11, 12) goes. That leaves ten and three.
4. The new job is a member returning a tool, which is what the live plan is for. The plan's title and two-minute criterion stay as they are.
5. Ended jobs and 06, which is in progress, are not moved. 07 stays because members need the code to fetch a tool.
6. The new job builds on 03 and 05, both ended. It can be given out once 06 has ended and the midpoint step back is made; the second stage then has four jobs, the most allowed at once.
7. Only one delivery plan of a strategic plan may be live, so 09, 11 and 12 wait until `no-waiting-1.md` ends. The meeting should be told.
8. The desk plan comes before broken tools because its jobs are already written. It is the third of the four delivery plans allowed.
9. Before the new job is given out, its author checks the eight minutes and any edges against the files of 03, 05 and 07, which I have not seen.
