I've written one short work plan for this repair, and an Implementer can start from it alone. You were right about the size: it's one line of code. I haven't run anything, and the plan hasn't been through the plans check.

**Cause:** Monday's tidying moved the lists' orders into `src/lists/orders.ts`. There, `shelf` was given the same rule as `name`, so both buttons sort by name.

**New file: `.agent/plans/tiers/work-plans/by-shelf-order.md`**

```markdown
---
id: 5c0e7b92-3d4f-4a86-9b1e-c27f60d8a354
type: WorkPlan
title: The button "By shelf" prints the morning list in shelf order again
restores: "70c962a9-ad79-4774-be2b-c9ce4489d97a#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: With "By shelf", the list goes from the lowest shelf number to the highest, and on one shelf by the tools' names.
    proofs:
      - kind: measurement
        shows: the "By shelf" list of the chosen day has the same lines, in the same order, as the list put in order by hand beforehand
  - id: "#c2"
    text: With "By name", the list is the same as before the change.
    proofs:
      - kind: measurement
        shows: the "By name" lists of the chosen day, printed before and after the change, have no difference
reviews:
  - perspective: Does the change bring back the shelf order that worked before 16 November 2026, and do no more?
    reviewer: Code Reviewer
    moment: before its pull request opens
edges: []
writes:
  - repository: tool-library
    path: src/lists/orders.ts
  - repository: tool-library
    path: CHANGES.md
estimate_minutes: 5
---

# The button "By shelf" prints the morning list in shelf order again

The button "By shelf" will again print the morning list in the order of the shelves. Since Monday 16 November 2026 it has printed the order of the tools' names, so helpers walk back and forth, and need nearly an hour for what took twenty minutes. One line in `src/lists/orders.ts` is put right, and the lists of one day are compared before and after.

## Job

1. Make the lists under "Proof first". If "By shelf" already prints the shelf order, change nothing and tell the owner.
2. In `src/lists/orders.ts`, replace the line that begins `shelf:` with this one:

   `  shelf: (a: Booking, b: Booking): number => a.shelf - b.shelf || a.tool.localeCompare(b.tool),`

3. Print both lists of the same day again, and compare them with those from step 1.
4. In `CHANGES.md`, add a line at the top of the list, with the day of the change as its date: `The button "By shelf" prints the morning list in shelf order again. Since 2026-11-16 it had printed the order of the names.`
5. Have the review made, then open the pull request.

## Inputs

- `src/lists/orders.ts`: `shelf` now compares the tools' names, exactly as `name` does.
- `src/desk/morning-list.ts`: the only file that uses these orders. It is right as it stands.
- `src/bookings/booking.ts`: `shelf` is a number, so shelf 2 comes before shelf 10.
- `CHANGES.md`: the orders were moved into one file on 2026-11-16, under no plan.
- `.agent/plans/tiers/work-plans/ready-at-opening-1-02.md`: its criterion fixes the order to restore, and was met on 2026-06-11.

## Proof first

Choose a day whose bookings are on several shelves, with at least two different tools on one shelf and, if there is such a day, shelf numbers both below and above 10. Before the change, print its list with each button and keep both. Then put the lines in order by hand, by shelf number and on one shelf by the tool's name. The "By shelf" list must differ from it now, and match it after the change.

## Who gains

Helpers at the desk, who can fetch the day's tools in one walk along the shelves.

## When it stops

It stops if "By shelf" already prints the shelf order before the change, since the cause named here would then be wrong.

## Settled here

- The order is mended where it now stands, and Monday's tidying is not undone: one line restores the behaviour.
- The estimate rests on the two work plans that built this list, estimated at 9 and 8 minutes. This changes one line of code, and most of the time goes to the comparison.
```

No existing plan changes. This plan points to the twenty-minute result you accepted in "The day's tools are ready when the door opens", which can stay closed.

- **It can start today:** as a repair of something you already accepted, it needs no further agreement. If the corrected program reaches the desk before opening, tomorrow's helpers are spared the long round.
- **Until it's fixed:** each line of the list starts with its shelf number, so a helper can put the lines in shelf order by hand before setting out.
- **Getting it to the desk:** I found nothing here about how a change gets there, so the plan ends at the pull request. Please make sure that last step happens, then time the next morning's round. It should be back to about twenty minutes.
- **Before you commit the plan:** the plans command isn't in this repository. If you have it in another checkout, stage the file, then run `pnpm agent-tools:plans --root tool-library=<full path to this repository's .agent/plans/tiers>` there.
