**1. Plans that change, are new or go away** (all under `.agent/plans/tiers/`)

- `delivery-plans/no-waiting-1.md` (changes): Members fetch and return a tool without waiting at the desk. It gives up 09, 11 and 12, and takes the new job into its second stage and pull request `#C`, beside 10. Its Intent now leaves the desk's screen to `no-waiting-3.md` and broken tools to `no-waiting-2.md`.
- `delivery-plans/no-waiting-3.md` (new, `state: written`, `place: 2`): The desk looks after the lockers and the day's bookings from its own screen.
- `delivery-plans/no-waiting-2.md` (changes, `place: 2` becomes `place: 3`): A broken tool is mended before it is lent again, with its purpose and `state: named` unchanged.
- `work-plans/no-waiting-1-13.md` (new): A member puts a tool back into a locker after the library has closed, and the loan ends there and then.
- `work-plans/no-waiting-3-01.md` (new path for 09; `no-waiting-1-09.md` goes away): A locker left open for five minutes rings the desk.
- `work-plans/no-waiting-3-02.md` (new path for 11; `no-waiting-1-11.md` goes away): The desk can open any locker from its screen.
- `work-plans/no-waiting-3-03.md` (new path for 12; `no-waiting-1-12.md` goes away): The desk sees the bookings of the day in one list.

The three moved work plans keep their `id`s; only their file name, `number` and `serves` change.

**2. Where each job stands**

07: no-waiting-1.md
08: no-waiting-1.md
09: no-waiting-3.md
10: no-waiting-1.md
11: no-waiting-3.md
12: no-waiting-3.md
New job (13): no-waiting-1.md

**3. Reasons**

1. `no-waiting-1.md` already has twelve work plans, and ended ones count, so a thirteenth is not allowed, however small.
2. The job lets members do something new, so it is new work and not a fix. It needs its own work plan, and eight minutes is within the limit of ten.
3. Returning a tool without the desk is what `no-waiting-1.md` promises, so the job belongs there.
4. 09, 11 and 12 serve the desk, not the member. They are one separate result, and none has started; `no-waiting-1.md` then holds ten.
5. Only one delivery plan here may be live, so in a later plan the new job would wait. Here it can start once 06 has ended and the midpoint step back is done.
6. It builds on 03 and 05, which have ended. The moved numbers are not used again, so it is 13.
7. `no-waiting-3.md` comes next because its work is already planned; how tools are mended is still open. That makes three delivery plans, within the appetite of four.
8. The cost: until `no-waiting-3.md` is live, an open locker does not ring the desk, and the desk cannot open one from its screen.
9. A Reviewer checks the split before it is committed. I have not seen the work plans' files, so that check must confirm that nothing in 07, 08, 10 or 13 waits for 09, 11 or 12.
