Your guess is right: it is one small job. The new "By shelf" order in `src/lists/orders.ts` sorts by the tool's name, just like "By name". That file came in with Monday's tidying (`CHANGES.md`, 16 November). I have written one work plan, and no existing file changes.

**Save as `.agent/plans/tiers/work-plans/by-shelf-order.md`:**

```markdown
---
id: 3f8d1c52-7b0e-4e96-a4d3-9c61e25fb870
type: WorkPlan
title: The button "By shelf" gives the order of the shelves again
restores: "70c962a9-ad79-4774-be2b-c9ce4489d97a#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: With "By shelf", the list goes from the lowest shelf to the highest, and on one shelf by the tools' names.
    proofs:
      - kind: measurement
        shows: the four sample bookings, printed with `shelf`, stand line for line as under "Proof first"
  - id: "#c2"
    text: With "By name", the list is still in the order of the tools' names.
    proofs:
      - kind: measurement
        shows: the same bookings, printed with `name`, come as Axe, Drill, Hammer, Saw
reviews:
  - perspective: Does the change restore the order of the shelves, and do no more?
    reviewer: Code Reviewer
    moment: before its pull request opens
edges: []
writes:
  - repository: tool-library
    path: src/lists/orders.ts
  - repository: tool-library
    path: CHANGES.md
estimate_minutes: 3
---

# The button "By shelf" gives the order of the shelves again

The button "By shelf" will again print the morning list in the order of the shelves. Since Monday 16 November 2026 it has printed the order of the tools' names, so helpers walk back and forth, and need nearly an hour for what took twenty minutes. One line in the file that holds the orders of the lists is put right.

## Job

1. Make the proof below, and see `shelf` fail.
2. In `src/lists/orders.ts`, replace the line that begins `shelf:` with:
   `shelf: (a: Booking, b: Booking): number => a.shelf - b.shelf || a.tool.localeCompare(b.tool),`
3. Run the proof again, and see both orders pass.
4. In `CHANGES.md`, add as the first entry, with the day of the change: `- YYYY-MM-DD: "By shelf" prints the morning list in the order of the shelves again. It had printed the order of the names since 2026-11-16.`

## Inputs

- `src/lists/orders.ts`: `shelf` compares `a.tool` with `b.tool`, just as `name` does. This is the cause.
- `src/desk/morning-list.ts` sorts by the order it is given, and `src/bookings/booking.ts` holds `shelf` as a number. Neither changes.
- `work-plans/ready-at-opening-1-02.md`, done on 11 June 2026: its criterion fixes the order, tools on one shelf included.
- `CHANGES.md`, 2026-11-16: the orders were moved into one file, under no plan.

## Proof first

In a new folder outside the repository, write `proof.ts`. It imports `morningList` by the full path of `src/desk/morning-list`, and prints its lines for the day `2026-11-20`, with `shelf` and then with `name`. Run it with `npx tsx proof.ts`. The bookings, all for that day, in this order (tool, shelf, member): Drill, 10, A; Saw, 2, B; Hammer, 2, C; Axe, 12, D.

With `shelf` the lines must be `2  Hammer  C`, `2  Saw  B`, `10  Drill  A`, `12  Axe  D`. Before the mend they come as Axe, Drill, Hammer, Saw.

## Who gains

Helpers, who walk along the shelves once, and have the day's tools on the counter sooner.

## When it stops

If `shelf` already passes before the mend, the cause is elsewhere: stop, and tell the owner.
```

**What you should know**

- **It can start today.** It repairs something you had already accepted, the twenty minutes on the counter, so it needs no further yes. Every morning it waits costs the helpers more than half an hour, so I would not hold it until tomorrow if someone is free.
- **I have run nothing.** I found the cause by reading the code. Before you commit the plan, stage it and run your plans check (`pnpm agent-tools:plans`, from the checkout that has it). I made up the `id` by hand, so if the check objects to it, replace it with one from `uuidgen`.
- **The proof uses `npx tsx`.** I found no tests or test runner here. `npx` may download `tsx` the first time.
- **Two things are outside the files I can see:** the code for the button itself, and how a change reaches the desk. Once the mend is merged, put it live in your usual way. Then press "By shelf" and time the first morning, which should be back to about twenty minutes.
