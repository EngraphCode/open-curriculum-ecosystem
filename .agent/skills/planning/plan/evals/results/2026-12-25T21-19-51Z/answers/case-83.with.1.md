I found the cause, and you are right that it is one small job. Since the tidying on 16 November, the "By shelf" order in `src/lists/orders.ts` (line 6) is a copy of the "By name" order. The mend is one line, and I estimate 3 minutes for an agent.

**New file: `.agent/plans/tiers/work-plans/by-shelf-order.md`**

```markdown
---
id: new
type: WorkPlan
title: By shelf prints the morning list in the order of the shelves again
version: new
state: open
kind: bug fix
restores:
  id: new
  criterion: 01a05f35-e6c3-7f60-8775-032f82052708
estimate_minutes: 3
writes:
  - tool-library/src/lists/orders.ts
  - tool-library/CHANGES.md
decisions:
  - id: new
    question: What does the mended line say?
    answer: "In `src/lists/orders.ts`, the `shelf` line becomes `shelf: (a: Booking, b: Booking): number => a.shelf - b.shelf || a.tool.localeCompare(b.tool),`. The shelf is a number, so 10 comes after 2."
  - id: new
    question: Does each list get its own orders back?
    answer: No. The orders stay together in `src/lists/orders.ts`, and only the `shelf` line changes there.
  - id: new
    question: How is the proof made, when the repository has no tests?
    answer: By a throwaway script outside the repository that calls `morningList` with the bookings under "Job". It is not committed, and no test tool is added.
  - id: new
    question: What does `CHANGES.md` say?
    answer: "A new first entry, with the day of the mend as YYYY-MM-DD, then: `\"By shelf\" prints the morning list in the order of the shelves again. Since 2026-11-16 it had printed it in the order of the names.`"
find_first:
  - id: new
    path: tool-library/src/lists/orders.ts
  - id: new
    path: tool-library/src/desk/morning-list.ts
  - id: new
    path: tool-library/src/bookings/booking.ts
  - id: new
    path: tool-library/.agent/plans/tiers/work-plans/ready-at-opening-1-02.md
proof_first:
  - id: new
    proof: 01a1f41f-fee0-7c3a-9b52-6e08d47fa1c5
update_after:
  - id: new
    path: tool-library/CHANGES.md
criteria:
  - id: new
    text: With "By shelf", the list goes from the lowest shelf to the highest, and on one shelf by the tools' names.
    proofs:
      - id: 01a1f41f-fee0-7c3a-9b52-6e08d47fa1c5
        kind: observation
        shows: "For the bookings under \"Job\", the order `shelf` gives Axe, Clamp, Drill, Ladder, Saw before the mend, and Drill, Saw, Clamp, Axe, Ladder after it."
  - id: new
    text: With "By name", the list still goes by the tools' names.
    proofs:
      - id: new
        kind: observation
        shows: "For the same bookings, the order `name` gives Axe, Clamp, Drill, Ladder, Saw before the mend and after it."
stopping_criteria:
  - id: new
    text: Before the mend, the order `shelf` does not give the tools by name. The cause is then not the one named here.
---

# By shelf prints the morning list in the order of the shelves again

The button "By shelf" will again print the morning list in the order of the shelves. Since 2026-11-16 it prints the tools by name, so helpers walk back and forth, and the counter takes them nearly an hour instead of twenty minutes. When the orders of the lists were put together in one file, the shelf order became a copy of the name order. One line there is put right.

## Job

1. Write the throwaway script. It calls `morningList` for the day `2026-11-20`, once with `shelf` and once with `name`, with these bookings in this order, each for that day and with the member `Test`:

   | Tool | Shelf |
   | --- | --- |
   | Saw | 1 |
   | Ladder | 10 |
   | Axe | 3 |
   | Drill | 1 |
   | Clamp | 2 |

2. Run it, and see that both orders give the tools by name.
3. Change the `shelf` line in `src/lists/orders.ts` as decided above.
4. Run the script again, and set both results against the criteria.
5. Add the entry to `CHANGES.md`.

## Who gains

Helpers, who walk along the shelves once and have the day's tools on the counter sooner.
```

No existing file changes now. The Implementer will change `src/lists/orders.ts` and `CHANGES.md`.

**After you save it**

1. From the checkout that has the plans command, run `pnpm agent-tools:plans --stamp --root tool-library=<workspace>/.agent/plans/tiers`. It replaces each `id: new` and the version. Leave the one long id that I wrote: two places in the file must match.
2. Stage the plan, run the same command without `--stamp`, and mend any error it names. I could not run this check.
3. Commit the plan.

**What to know**

- **It can start today.** It restores the twenty minutes you agreed to in "The day's tools are ready when the door opens", so it needs no new yes from you. If the mend is in use before opening, tomorrow's helpers are spared the walking.
- **Until then,** each line of the list begins with its shelf number, so helpers can number or cut up the lines in shelf order before they set out.
- **Why it has no parent plan:** the plans for the morning list are finished, and this repairs what they delivered. I did not reopen them or start a new one.
- **What is not proven yet:** I read the code but ran nothing. The plan has the Implementer see the fault before mending it. Please time the first morning afterwards, because only that shows the twenty minutes are back.
