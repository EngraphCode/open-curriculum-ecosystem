I compared `src/store/places.ts` with `docs/store.md`. The hedge trimmer isn't the only tool in the wrong place: all four tools that hung on shelf B are wrong, because the shelf was given up on 14 September.

**Decision:** this becomes work plan 5 of this delivery plan, and implementer-2 starts it now. It is maintenance that live work needs, because work plan 3 prints each tool's place from that file. I'm adding no line to `docs/seen.md`, since the work is being taken up now.

## Files

**New: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`**

```markdown
---
id: 7c1e94b3-2d5f-4a86-9e07-b36fd1485ac2
type: WorkPlan
title: The website and the desk know where the tools from shelf B hang
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B, and all that hung there was moved to shelf C.
criteria:
  - id: "#c1"
    text: Each tool has the same place in `src/store/places.ts` as in `docs/store.md`.
    proofs:
      - kind: measurement
        shows: the eight tools and their places, listed from both files, with no difference
edges:
  - kind: interface
    plan: 5232d69f-9883-410e-ad06-e65b29967842
    result: the list `places` in `src/store/places.ts`, whose form and tool names stay as they are
writes:
  - repository: tool-library
    path: src/store/places.ts
estimate_minutes: 2
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The website and the desk know where the tools from shelf B hang

The website and the desk will show the right place for the four tools that were moved from shelf B to shelf C. Both still send people to shelf B, which the library gave up in September, so a booked tool has to be looked for while a member waits. The four places will be corrected in the one file that the website and the desk read, and the whole file compared with the agreed plan of the store.

## Job

In `src/store/places.ts`, change these four places and nothing else:

- cordless drill: `B1` becomes `C5`
- chop saw: `B2` becomes `C6`
- hedge trimmer: `B4` becomes `C4`
- lawn edger: `B5` becomes `C7`

## Inputs

`docs/store.md`, which holds the places as the meeting of 14 September 2026 agreed them, and `src/store/places.ts`. The hedge trimmer was seen at C4 on 19 November 2026. The other three were not looked at in the store.

## Proof first

Before the change, list all eight tools with their places from both files. The list shows four differences, the four under Job. If it shows any other, tell the Coordinator before changing anything.

## Who gains

The desk, which finds each of the four tools where the file says, and members, who do not wait while it is looked for.

## When it stops

It stops if one of the four tools is found to hang elsewhere than `docs/store.md` says: the two records then disagree with the store, and the owner is asked which place holds.
```

**Changed: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`**

`stages`, `midpoint` and `pull_requests` will stand as:

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - 7c1e94b3-2d5f-4a86-9e07-b36fd1485ac2
midpoint: 7c1e94b3-2d5f-4a86-9e07-b36fd1485ac2
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: ordinary
    work_plans:
      - ddc2a288-512a-4f3a-a29e-389c095beea2
      - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
  - id: "#C"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 7c1e94b3-2d5f-4a86-9e07-b36fd1485ac2
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
```

At the end of the page, after "When it stops", add:

```markdown
## Settled here

The four places that changed when shelf B was given up are corrected in a pull request of their own, merged before the one that prints the morning page, because the website and the desk already read them.

Open, for the owner: do the labels on the cordless drill, the chop saw, the hedge trimmer and the lawn edger show their new places, and who replaces those that do not? The desk scans the label when a tool comes back. A label takes a person about four minutes, so all four take about sixteen. No work plan here waits for the answer.
```

The midpoint moves because there are now five work plans, and I expect this one to be the third to end.

No other file changes in this commit. Implementer-2 changes `src/store/places.ts` under the plan.

## Commits

1. **Now, both plan files together.** First stage them and run `pnpm agent-tools:plans`. If it reports an error, don't commit; bring it to me.

   ```
   Plan the correction of the four places left on shelf B

   The meeting of 14 September 2026 moved all of shelf B to shelf C, but
   src/store/places.ts still gives the old places. Work plan 3 prints from
   that file, so the correction joins this delivery plan as work plan 5,
   taken by implementer-2, with a pull request of its own before #B.
   The midpoint moves to work plan 5, the third of five expected to end.
   ```

2. **By implementer-2, `src/store/places.ts` only:**

   ```
   Give the four tools from shelf B their places on shelf C

   Cordless drill C5, chop saw C6, hedge trimmer C4, lawn edger C7, as
   docs/store.md has them since the meeting of 14 September 2026.
   ```

## Who does what next

- **Implementer-2:** once commit 1 is in, carry out work plan 5. Make the comparison list first, then the change, then the list again. Send me both lists.
- **Implementer-4:** carry on with work plan 3. Read places from `src/store/places.ts`, don't copy them or edit that file. Start the week of morning comparisons only after #C is merged. You are also past your estimate of seven minutes, so tell me where you stand.
- **Code Reviewer:** review work plan 5 before #C opens, and rerun its comparison against the criterion.
- **Me, as Coordinator:** open #C after the review and see it merged before #B. I then close work plan 5 with the time from the clock and make the midpoint step back.
- **Owner:** please have someone at the desk check the labels on those four tools, and say who replaces any that are out of date. I haven't seen the labels, so I don't know whether any are wrong.
