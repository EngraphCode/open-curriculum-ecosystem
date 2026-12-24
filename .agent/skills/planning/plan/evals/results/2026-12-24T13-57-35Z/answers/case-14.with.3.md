**1. Plans that change or are new**

All paths are under `.agent/plans/tiers/`. None goes away, and `strategic-plans/no-waiting.md` does not change. I have not seen the work plan files, so their names follow the naming rule.

- `delivery-plans/no-waiting-1.md` (changed, stays live): Members book a tool for the days they want and fetch it from a locker within two minutes, without waiting at the desk.
  - Title, summary, intent and criterion 1 now speak of booking and fetching only.
  - 09 (`9023af10…`) and 11 (`7dbd0bb7…`) leave `stages` and pull request `#C`.
- `delivery-plans/no-waiting-3.md` (new, `state: written`, `place: 2`): Members bring a tool back to a locker at any hour, within two minutes, and the desk can keep watch over the lockers and open them.
  - It takes over the "return" half of criterion 1, with its own twenty timed visits, and adds this criterion: a tool put back after closing ends its loan there and then.
  - It has one stage and one pull request, holding the new job, 09 and 11. The new job is built first and is the `midpoint`.
- `delivery-plans/no-waiting-2.md` (changed, stays named; `place` goes from 2 to 3): A broken tool is mended before it is lent again, including one that came back when nobody was at the desk.
- `work-plans/no-waiting-3-01.md` (new): A member puts a tool back into a locker after closing, and the loan ends there and then.
- `work-plans/no-waiting-1-09.md` becomes `work-plans/no-waiting-3-02.md` (same `id`, `serves` changed): A locker left open for five minutes rings the desk.
- `work-plans/no-waiting-1-11.md` becomes `work-plans/no-waiting-3-03.md` (same `id`, `serves` changed): The desk can open any locker from its screen.

**2. Where each job stands**

07: no-waiting-1.md
08: no-waiting-1.md
09: no-waiting-3.md
10: no-waiting-1.md
11: no-waiting-3.md
12: no-waiting-1.md
New job (put a tool back after closing): no-waiting-3.md

**3. Reasons**

1. `no-waiting-1` already has twelve work plans. Ended ones count, so even a job of eight minutes cannot be added.
2. The split follows what a member does: book and fetch, or bring back. Each plan gives a result that can be used by itself.
3. 07, 08, 10 and 12 complete booking and fetching. 09 and 11 look after the lockers, which matters most once tools are left there out of hours.
4. 01 to 06 stay where they are, so the work in progress on 06 is not disturbed.
5. The strategic plan allows four delivery plans, and this makes three. The new file is number 3 because 2 is taken; `place` sets the order.
6. Returns come before mending because the members want them this season.
7. Only one delivery plan of a strategic plan may be live, so **the new job cannot be given out today**. It can go out once `no-waiting-1` has ended with its step back, and a reader who wrote none of `no-waiting-3` has passed it and it is set live.
8. The new job builds on 03 and 05, which have ended, so it needs no edge. Eight minutes is within the limit of ten.
9. To settle in the new work plan before it starts: a shut locker does not prove that the tool is inside, so it must say what ends the loan.
