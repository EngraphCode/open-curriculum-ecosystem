I've written one new file, a work plan for a bug fix, and no existing file changes now. You were right that it's one job of a few minutes: I put it at five, though there's no record of how long like work took.

**Save as `.agent/plans/tiers/work-plans/shelf-order-of-the-morning-list.md`:**

```markdown
---
id: 01a1f41f-fee0-7c3a-9e52-6b1d84f7a093
type: WorkPlan
title: "By shelf" prints the morning list in the order of the shelves again
version: new
state: open
kind: bug fix
restores:
  id: 01a1f41f-fee0-71d8-a4b6-e39c5072fd1e
  criterion: 01a05f35-e6c3-7f60-8775-032f82052708
estimate_minutes: 5
writes:
  - tool-library/src/lists/orders.ts
  - tool-library/CHANGES.md
decisions:
  - id: 01a1f41f-fee0-7f05-8c71-2ad96be4380f
    question: How does the order `shelf` compare two bookings?
    answer: By the number in `shelf`, the lowest first, and on one shelf by the tools' names, as `name` does.
find_first:
  - id: 01a1f41f-fee0-7692-b0e4-951fc83d7a6b
    path: tool-library/src/lists/orders.ts
  - id: 01a1f41f-fee0-7ab7-93cd-08e6f2517bc4
    path: tool-library/src/desk/morning-list.ts
  - id: 01a1f41f-fee0-724e-8f19-c75a30be96d2
    path: tool-library/src/bookings/booking.ts
update_after:
  - id: 01a1f41f-fee0-7d61-a72f-4e8b19c0653a
    path: tool-library/CHANGES.md
criteria:
  - id: 01a1f41f-fee0-7389-bd04-f162a7e95c80
    text: With "By shelf", the list goes from the lowest shelf to the highest, and on one shelf by the tools' names.
    proofs:
      - id: 01a1f41f-fee0-7e1c-86ba-5d3097f4c2e8
        kind: observation
        shows: the list of one day, whose bookings include shelves 2 and 10 and two tools on one shelf, with 2 before 10 and the two tools by name
  - id: 01a1f41f-fee0-7047-9ad3-b82e6c15f97d
    text: With "By name", the list is still in the order of the tools' names.
    proofs:
      - id: 01a1f41f-fee0-7bf4-a158-60c9d2e37b4a
        kind: observation
        shows: the list of the same day, in the order of the tools' names
---

# "By shelf" prints the morning list in the order of the shelves again

The button "By shelf" will again print the morning list from the lowest shelf to the highest, and on one shelf by the tools' names. In `src/lists/orders.ts` the order `shelf` compares the tools' names, just as `name` does. One line there is put right. The button "By name" stays as it is.

## Why

Since Monday 2026-11-16 helpers who press "By shelf" get the list in the order of the names, and walk back and forth between the shelves. The day's tools take them nearly an hour, where they took twenty minutes. The orders of the lists were put together in one file that same day.

## Job

1. Take a day's bookings, made up if need be, that include shelves 2 and 10 and two tools on one shelf, and whose order by shelf is not their order by name. Print the list with "By shelf", and see that it comes out by name. If it does not, stop and tell whoever gave you this job: the cause is then another.
2. In `src/lists/orders.ts`, replace the line that begins `shelf:` with this one:

   `shelf: (a: Booking, b: Booking): number => a.shelf - b.shelf || a.tool.localeCompare(b.tool),`

3. Print the list of the same day with each button, and hold both against the criteria.
4. Take out any bookings that you made up.
5. In `CHANGES.md`, add this as the first item, with the day of the work as its date: `The button "By shelf" prints the morning list in the order of the shelves again. Since 2026-11-16 it had printed it in the order of the names.`

## Who gains

- **A helper before opening**
  - **When:** They press "By shelf", and the day's tools hang on many shelves.
  - **Value:** Fetch them all in one walk along the shelves.
  - **Happened:** Since 2026-11-16 helpers have walked back and forth, for nearly an hour.

## Impact

Our own reading: the tools are on the counter when the door opens, and the helpers are free for the first members.
```

**The cause:** on Monday 16 November the orders of the lists were moved into `src/lists/orders.ts`. There, `shelf` has the same comparison as `name`, so both buttons print the same list. I found this by reading the code and ran nothing, so the plan's first step confirms it.

**Why it stands alone:** the plans behind the morning list are all done and stay as they are. This one restores a criterion of `strategic-plans/ready-at-opening.md`: one helper has the day's tools on the counter within twenty minutes. That plan already has its agreement, so the fix needs no new one, and the Implementer can start once you have saved and committed the file.

**For you to do:**
- **Ids and version:** I made the ids by hand. `version: new` is a placeholder. If you have the plans command, run its `--stamp` and then its check, as I could do neither.
- **The twenty minutes:** the plan proves the order of the list, not the time. On the first morning after the fix, time one helper.

**Left out:** I saw no tests in the repository, so nothing would catch this if the orders were tidied again. You didn't ask for one, so the plan doesn't add it.
