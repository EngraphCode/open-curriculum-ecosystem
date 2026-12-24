**1. Plans that change, are new or go away**

All paths are under `.agent/plans/tiers/`.

- `delivery-plans/no-waiting-1.md` (changes, stays live): Members fetch and return a tool through the lockers without waiting at the desk. 08, 10 and 12 leave its `stages` and `pull_requests`, the new job joins stage two and pull request `#C`, and its Intent leaves the care of bookings to `no-waiting-3.md`.
- `delivery-plans/no-waiting-3.md` (new, `place: 2`, written in full but not live): Members and the desk keep track of every booking up to its day.
- `delivery-plans/no-waiting-2.md` (changes only from `place: 2` to `place: 3`, stays named): A broken tool is mended before it is lent again.
- `work-plans/no-waiting-1-13.md` (new): A member puts a tool back into a locker after the library has closed, and the loan ends there and then.
- `work-plans/no-waiting-1-08.md` (goes away) becomes `work-plans/no-waiting-3-01.md`, with the same `id`: A message goes out the evening before a booking.
- `work-plans/no-waiting-1-10.md` (goes away) becomes `work-plans/no-waiting-3-02.md`, with the same `id`: A member can add a day to a booking.
- `work-plans/no-waiting-1-12.md` (goes away) becomes `work-plans/no-waiting-3-03.md`, with the same `id`: The desk sees the bookings of the day in one list.

**2. Where each job then stands**

07: no-waiting-1.md
08: no-waiting-3.md
09: no-waiting-1.md
10: no-waiting-3.md
11: no-waiting-1.md
12: no-waiting-3.md
13 (new job): no-waiting-1.md

**3. Reasons**

1. `no-waiting-1.md` already has twelve work plans. Ended ones count, so a thirteenth breaks the ceiling, however small it is.
2. The new job is a feature: members can do something new. It is not upkeep or a fix, and eight minutes fits one work plan.
3. It belongs in the live plan, whose criterion is about fetching and returning, and being there gets it built this season.
4. So the plan is split by subject: lockers (07, 09, 11, 13) stay, and the care of bookings (08, 10, 12) moves. 01 to 06 stay, as they are ended or in progress.
5. `no-waiting-1.md` then has ten work plans and `no-waiting-3.md` has three. The bet has three delivery plans of its appetite of four.
6. `no-waiting-2.md` is about mending, so neither the new job nor the bookings fit there. The bookings were promised before it, so they keep their turn.
7. Only one delivery plan of the bet may be live, so 08, 10 and 12 now wait until `no-waiting-1.md` ends. The members' meeting should be told.
8. 13 builds on 03 and 05, both ended. It starts with stage two, after 06 ends and the midpoint step back.
9. I could not see the work plans' files. Before the commit, check that no job that stays has an edge to 08, 10 or 12, and that the file names are as I assume.
10. A Reviewer reads the split, and `pnpm agent-tools:plans` must pass, before 13 is given to an Implementer.
