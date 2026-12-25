I've written this as one small repair in a single new file; no existing plan changes. I haven't run anything, neither the fix nor the check on the plan.

**Save as `.agent/plans/tiers/work-plans/by-shelf-order.md`:**

````markdown
---
id: 5d0e93b7-2c4a-4f86-9b1d-e7a36c58f204
type: WorkPlan
title: The button "By shelf" gives the order of the shelves again
restores: "70c962a9-ad79-4774-be2b-c9ce4489d97a#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: With "By shelf", the list goes from the lowest shelf to the highest, and on one shelf by the tools' names.
    proofs:
      - kind: measurement
        shows: the `shelf` lines printed by the script under "Proof first" are the four expected there, in that order
  - id: "#c2"
    text: With "By name", the list is still in the order of the tools' names.
    proofs:
      - kind: measurement
        shows: the `name` lines printed by the same script are the four expected there, in that order, before and after the change
reviews:
  - perspective: Does the change bring back the order by shelf, and do no more?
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

# The button "By shelf" gives the order of the shelves again

The button "By shelf" will again print the morning list in the order of the shelves. Since 16 November 2026 it has printed the order of the tools' names, so helpers walk back and forth, and need nearly an hour for what took twenty minutes. One line in `src/lists/orders.ts` compares names where it should compare shelves, and is put right.

## Job

1. Make the script under "Proof first" and run it. The `shelf` lines should come out wrong, in the order of the names. If they are already right, change nothing, and tell the owner.
2. In `src/lists/orders.ts`, replace the line that begins `shelf:` with this one:

   ```ts
     shelf: (a: Booking, b: Booking): number => a.shelf - b.shelf || a.tool.localeCompare(b.tool),
   ```

3. Run the script again, and compare both lists with those expected.
4. In `CHANGES.md`, add this as the first entry, with the date of the day in place of `YYYY-MM-DD`:

   ```markdown
   - YYYY-MM-DD: The button "By shelf" gives the order of the shelves again. Since 2026-11-16 it had given the order of the tools' names.
   ```

5. Delete the script. Have the change reviewed, then open the pull request, with the output of both runs in its text.

## Inputs

- `src/lists/orders.ts`: `shelf` holds the same comparison as `name`. This is the cause.
- `src/desk/morning-list.ts`: sorts with `orders[order]`. It is right as it stands.
- `src/bookings/booking.ts`: `shelf` is a number, so shelf 2 comes before shelf 10.
- `CHANGES.md`: the orders were brought together in one file on 2026-11-16, under no plan.
- `.agent/plans/tiers/work-plans/ready-at-opening-1-02.md`: its criterion fixes the order by shelf, and by name on one shelf. It was closed as done on 2026-06-11.

## Proof first

Make `check-order.ts` in a new, empty folder outside the repository. Put the full path of the checkout in place of `<checkout>`:

```ts
import { morningList } from '<checkout>/src/desk/morning-list';

const day = '2026-11-20';
const bookings = [
  { tool: 'Saw', shelf: 10, member: 'Member A', day },
  { tool: 'Drill', shelf: 2, member: 'Member B', day },
  { tool: 'Clamp', shelf: 10, member: 'Member C', day },
  { tool: 'Ladder', shelf: 1, member: 'Member D', day },
];
console.log('shelf', morningList(bookings, day, 'shelf'));
console.log('name', morningList(bookings, day, 'name'));
```

Run it from that folder with `npx tsx check-order.ts`. The tools expected, in order:

| Order | First | Second | Third | Fourth |
| --- | --- | --- | --- | --- |
| `shelf` | 1 Ladder | 2 Drill | 10 Clamp | 10 Saw |
| `name` | 10 Clamp | 2 Drill | 1 Ladder | 10 Saw |

Before the change, the `shelf` lines come in the order of the `name` row.

## Who gains

Helpers at the desk, who can walk along the shelves once again, as soon as the mended version is in use there.

## When it stops

It stops if the first run shows the `shelf` lines already right: the cause is then somewhere else, and this plan does not fit it.

## Settled here

- This is a bug fix: the order worked before, and helpers can do nothing new after it.
- The orders stay together in `src/lists/orders.ts`, since only the one comparison is wrong.
- No test file is added, since the repository has no test runner, and choosing one is more than this repair.
- The estimate is below the 8 minutes estimated for `ready-at-opening-1-02`, which also made a button and changed a page.
- Putting the mended version into use at the desk is not part of this job, since the repository does not say how that is done.
````

**What went wrong:** you are right that it is one small job. On Monday the sort orders of the lists were moved into one file, `src/lists/orders.ts`. There, "By shelf" was given the same comparison as "By name". One line of code puts it right, and I estimate 5 minutes for the job, review and release not included.

**Tomorrow morning:** the helpers need not wait for the plan.
- If you still have the version from before Monday, put it back at the desk now. I found no earlier commit here to go back to.
- Otherwise, each printed line starts with its shelf number, so they can sort the lines by that number before they walk.

**Before the Implementer starts:**
- **Agreement:** the plan needs no new agreement. It restores the twenty minutes already accepted in "The day's tools are ready when the door opens". That plan stays closed.
- **Check:** stage the new file. Then, in the checkout that has the planning tools, run `pnpm agent-tools:plans --root tool-library=<full path to .agent/plans/tiers>`. Commit the file once it shows no error.
- **The `id`:** I wrote it by hand, as I can't run `uuidgen`. You can replace it with a generated one before you commit, as nothing else refers to it yet.

**After the merge:** the helpers gain only when the mended version is running at the desk. The files don't say how that is done, so please arrange it as you usually do. Then time the next morning's round to see whether it is back to twenty minutes.
