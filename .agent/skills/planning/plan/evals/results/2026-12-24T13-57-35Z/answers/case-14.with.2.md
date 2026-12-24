**1. Plans that change, are new or go away** (all under `.agent/plans/tiers/`)

- `delivery-plans/no-waiting-1.md` (changes, stays live): Members book, fetch and return a tool by themselves through the website and the lockers, and can return one after the library has closed.
  - Title, summary and Intent are rewritten to say this. `#c1` stays word for word, and a new `#c2` asks that a tool put back after closing ends its loan there and then.
  - 09, 11 and 12 leave `stages` and `#C`. The new job joins stage two and `#C`, beside 10.
- `delivery-plans/no-waiting-3.md` (new, `state: written`, `place: 2`, serves the same strategic plan and advances its `#c1`): The desk sees the day's bookings and puts right what goes wrong at the lockers, from its own screen.
- `delivery-plans/no-waiting-2.md` (changes only from `place: 2` to `place: 3`): A broken tool is mended before it is lent again.
- `work-plans/no-waiting-1-13.md` (new): A member puts a tool back into a locker after the library has closed, and the loan ends there and then.
- `work-plans/no-waiting-1-09.md` (becomes `no-waiting-3-01.md`, keeps its `id`, new `serves`): A locker left open for five minutes rings the desk.
- `work-plans/no-waiting-1-11.md` (becomes `no-waiting-3-02.md`, likewise): The desk can open any locker from its screen.
- `work-plans/no-waiting-1-12.md` (becomes `no-waiting-3-03.md`, likewise): The desk sees the bookings of the day in one list.

No plan is dropped.

**2. Where each job then stands**

07: no-waiting-1.md
08: no-waiting-1.md
09: no-waiting-3.md
10: no-waiting-1.md
11: no-waiting-3.md
12: no-waiting-3.md
New job (13): no-waiting-1.md

**3. Reasons**

1. `no-waiting-1` already has twelve work plans, the strict ceiling, and ended ones count. Eight minutes fits a work plan but earns no exception, so the plan is split.
2. The split is by who gains: members serve themselves (01 to 08, 10, 13: ten plans), and the desk watches over the lockers and the day (three plans). Each result is usable alone.
3. The new job is about returning a tool, which is the live plan's purpose. Only one delivery plan per strategic plan may be live, so in `no-waiting-3` it would have to wait.
4. It is in stage two: an Implementer can be given it once 06 has ended, the midpoint step back is done, and its file is written and checked.
5. Its number is 13 because numbers are names and are not used again.
6. `no-waiting-3` comes before the mending of broken tools because its work was already agreed for now. It goes live when `no-waiting-1` ends and someone who wrote none of it has read it.
7. That makes three delivery plans, within the appetite of four, so the strategic plan does not change.
8. To settle in 13 before it starts: a locker reports only open or shut, so how does it know that the tool is inside?
9. I could not see the work plans' files: check 09, 11 and 12 for edges and links to their old places, then run `pnpm agent-tools:plans` before the commit.
