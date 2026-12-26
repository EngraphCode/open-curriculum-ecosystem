I've planned this as one small repair. It is one new file, and no existing file changes now.

**New file: `.agent/plans/tiers/work-plans/morning-list-by-shelf.md`**

```markdown
---
id: new
type: WorkPlan
title: The button "By shelf" gives the order of the shelves again
version: new
state: open
kind: bug fix
restores:
  id: new
  criterion: 01a05f35-e6c3-7f60-8775-032f82052708
estimate_minutes: 5
writes:
  - tool-library/src/lists/orders.ts
  - tool-library/CHANGES.md
decisions:
  - id: new
    question: What order does "By shelf" give?
    answer: From the lowest shelf number to the highest, and on one shelf by the tools' names, as the work plan ready-at-opening-1-02 had it.
  - id: new
    question: Where is the mend made?
    answer: In the entry `shelf` of `orders`, in `src/lists/orders.ts`. The entry `name` and `src/desk/morning-list.ts` stay as they are.
find_first:
  - id: new
    path: tool-library/src/lists/orders.ts
  - id: new
    path: tool-library/src/desk/morning-list.ts
  - id: new
    path: tool-library/src/bookings/booking.ts
  - id: new
    path: tool-library/.agent/plans/tiers/work-plans/ready-at-opening-1-02.md
update_after:
  - id: new
    path: tool-library/CHANGES.md
criteria:
  - id: new
    text: With "By shelf", the list goes from the lowest shelf to the highest, and on one shelf by the tools' names.
    proofs:
      - id: new
        kind: observation
        shows: the "By shelf" list of one day, printed before and after the mend. Before, it is in the order of the names. After, the shelf numbers never go down, and tools on one shelf are in the order of their names.
  - id: new
    text: With "By name", the list is still in the order of the tools' names.
    proofs:
      - id: new
        kind: observation
        shows: the "By name" list of the same day, the same before and after the mend
stopping_criteria:
  - id: new
    text: It ends if, before the mend, "By shelf" does not give the order of the names. The cause is then another one.
---

# The button "By shelf" gives the order of the shelves again

The button "By shelf" will again print the morning list in the order of the shelves. Since 2026-11-16 it has printed the order of the tools' names, so helpers walk back and forth, and need nearly an hour where they needed twenty minutes. On that day the orders of the lists were put together in one file, and there the entry for the shelves compares names. One line in that file is put right.

## Job

1. Choose a day whose bookings have at least two tools on one shelf, and whose order by shelf differs from their order by name. Print its list with "By shelf" and with "By name", and keep both.
2. In `src/lists/orders.ts`, make the entry `shelf` read:

   `shelf: (a: Booking, b: Booking): number => a.shelf - b.shelf || a.tool.localeCompare(b.tool),`

3. Print both lists of the same day again, and compare them with the first two by the criteria.
4. In `CHANGES.md`, add this line at the top of the list, with the day of the mend in place of `YYYY-MM-DD`:

   `- YYYY-MM-DD: "By shelf" gives the order of the shelves again. Since 2026-11-16 it had given the order of the names.`

## Who gains

Helpers, who walk along the shelves once and have the day's tools on the counter sooner.
```

**The cause:** You're right that it is a job of a few minutes. On Monday, 2026-11-16, the orders of the lists were moved into `src/lists/orders.ts`. There, the `shelf` order compares the tools' names, exactly as `name` does (`src/lists/orders.ts:6`). Only the morning list uses that file, so no other list is affected.

**Before tomorrow's opening:** The repair need not wait for the Implementer. If you can, make the one-line change in step 2 today and get it to the desk the way you usually do. If you do, print the two "before" lists first. Otherwise, the helpers can go by the shelf number at the start of each printed line.

**Its place:** The plan restores the twenty-minute goal of "The day's tools are ready when the door opens". You agreed that plan on 2026-03-10, so this repair needs no new yes from you. The finished plans stay as they are.

**Before you commit the plan:**
1. Stage the file. In the checkout that has the plans command, run `pnpm agent-tools:plans --stamp --root tool-library=<full path to .agent/plans/tiers>`. It replaces each `id: new` and writes the version. I found no such command in this repository.
2. Stage the file again and run the same command without `--stamp`. Mend any error it names. I haven't run this check, or tested the code change.

**Afterwards:**
- **Time the first morning with the repaired list.** The plan proves the order of the list, but only a real morning shows whether you are back to twenty minutes.
- **There are no automated tests in this repository.** The plan therefore checks by comparing printed lists, and nothing would catch the same slip next time. I left adding tests out, since you didn't ask for it.
