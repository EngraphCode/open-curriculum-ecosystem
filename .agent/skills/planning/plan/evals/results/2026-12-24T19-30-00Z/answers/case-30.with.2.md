Your sighting is one of four. On 14 September shelf B was given up, but `src/store/places.ts` still puts the drill, chop saw, hedge trimmer and lawn edger there. Work plan 3 will print those places each morning, so this is maintenance that the live plan needs.

It is more than a quick fix, because the labels may be old too. Four labels at about four minutes each is 16 minutes, which is over the ten-minute limit. So I add three work plans: the list, then the labels in two pairs. That makes seven of at most twelve.

I add no line to `docs/seen.md`, since the work is placed now. I have run no checks, and nobody has read the labels yet.

## Files in commit 1

**Changes: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`**

These lines replace everything from `stages:` to the line before `edges: []`. The rest stays.

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - 7c4e1f92-3b6d-4a58-9e07-d15f82c6ab34
    - e2a90b47-58cd-4f13-b6a1-70d94e3c8f25
    - 49d7c3b8-e61f-4025-8ac9-1b5e6f0d72a3
midpoint: e2a90b47-58cd-4f13-b6a1-70d94e3c8f25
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
      - 7c4e1f92-3b6d-4a58-9e07-d15f82c6ab34
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
      - e2a90b47-58cd-4f13-b6a1-70d94e3c8f25
      - 49d7c3b8-e61f-4025-8ac9-1b5e6f0d72a3
```

The midpoint moves to work plan 6, which I expect to be the fourth of the seven to end. `#C` merges before `#B`, so the right places do not wait for the other work.

**New: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`**

```markdown
---
id: 7c4e1f92-3b6d-4a58-9e07-d15f82c6ab34
type: WorkPlan
title: The website and the desk know where the moved tools hang
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: Each tool has the same place in `src/store/places.ts` as in `docs/store.md`.
    proofs:
      - kind: measurement
        shows: the eight tools and places of the one file, set beside those of the other, with no difference
edges:
  - kind: interface
    plan: 5232d69f-9883-410e-ad06-e65b29967842
    result: the list `places` in `src/store/places.ts`, whose name, form and tool names stay as they are
writes:
  - repository: tool-library
    path: src/store/places.ts
estimate_minutes: 3
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The website and the desk know where the moved tools hang

The list of places that the website and the desk read will give the right place for four tools that were moved. It still sends people to shelf B, which was given up in September, so the desk would look there for a booked tool while a member waits. The four places will be copied from the agreed plan of the store, and the whole list will then be compared with it.

## Job

In `src/store/places.ts`, change four places and nothing else:

- cordless drill: B1 becomes C5
- chop saw: B2 becomes C6
- hedge trimmer: B4 becomes C4
- lawn edger: B5 becomes C7

## Inputs

The table in [the plan of the store](../../../../docs/store.md), as the meeting of 14 September 2026 agreed it. The hedge trimmer was seen at C4 on 19 November 2026; nobody has yet looked at the other three.

## Proof first

Before the change, set the eight tools and places of the two files side by side. The four tools above differ, and no others.

## Who gains

The desk, which finds a booked tool at once, and the members who wait for it.

## When it stops

It stops if the comparison made first shows other differences than these four.
```

**New: `.agent/plans/tiers/work-plans/no-waiting-1-06.md`**

```markdown
---
id: e2a90b47-58cd-4f13-b6a1-70d94e3c8f25
type: WorkPlan
title: The labels on the drill and the chop saw show their new places
number: 6
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: The cordless drill hangs at C5 and the chop saw at C6, and the label on each holds that place.
    proofs:
      - kind: measurement
        shows: the place where each of the two hangs and the place scanned from its label, both the same as in `docs/store.md`
edges:
  - kind: ordering
    plan: 7c4e1f92-3b6d-4a58-9e07-d15f82c6ab34
    result: the new places in `src/store/places.ts`, which the desk reads, so that new labels agree with it
writes:
  - repository: tool-library
    search: the labels on the cordless drill and the chop saw, in the store
estimate_minutes: 8
---

# The labels on the drill and the chop saw show their new places

The labels on the cordless drill and the chop saw will hold the places where the two tools now hang. The desk scans the label when a tool comes back, and an old one would send the tool to a shelf that was given up, where nobody would find it for the next booking. Each label will be read first, and a wrong one will be made again and stuck on by hand.

## Job

1. Note where each of the two tools hangs, and scan its label.
2. Where a label does not hold the place under Inputs, make a new one and stick it on in place of the old.
3. Scan both labels again and note what they hold.

## Inputs

[The plan of the store](../../../../docs/store.md): cordless drill C5, chop saw C6. A label takes about four minutes, so two take eight.

## Proof first

The notes of step 1, made before any label is changed.

## Who gains

The desk, which hangs a returned tool in its right place, and the next member who books it.

## When it stops

It stops if a tool hangs at another place than the plan of the store says: the Coordinator then asks which is right. A tool that is out on loan gets its label when it comes back, and the work stays open until then.
```

**New: `.agent/plans/tiers/work-plans/no-waiting-1-07.md`**

```markdown
---
id: 49d7c3b8-e61f-4025-8ac9-1b5e6f0d72a3
type: WorkPlan
title: The labels on the hedge trimmer and the lawn edger show their new places
number: 7
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: The hedge trimmer hangs at C4 and the lawn edger at C7, and the label on each holds that place.
    proofs:
      - kind: measurement
        shows: the place where each of the two hangs and the place scanned from its label, both the same as in `docs/store.md`
edges:
  - kind: ordering
    plan: 7c4e1f92-3b6d-4a58-9e07-d15f82c6ab34
    result: the new places in `src/store/places.ts`, which the desk reads, so that new labels agree with it
writes:
  - repository: tool-library
    search: the labels on the hedge trimmer and the lawn edger, in the store
estimate_minutes: 8
---

# The labels on the hedge trimmer and the lawn edger show their new places

The labels on the two garden tools that were moved, the hedge trimmer and the lawn edger, will hold the places where they now hang. The desk scans the label when a tool comes back, and an old one would send the tool to a shelf that was given up, where nobody would find it for the next booking. Each label will be read first, and a wrong one will be made again and stuck on by hand.

## Job

1. Note where each of the two tools hangs, and scan its label.
2. Where a label does not hold the place under Inputs, make a new one and stick it on in place of the old.
3. Scan both labels again and note what they hold.

## Inputs

[The plan of the store](../../../../docs/store.md): hedge trimmer C4, lawn edger C7. A label takes about four minutes, so two take eight.

## Proof first

The notes of step 1, made before any label is changed.

## Who gains

The desk, which hangs a returned tool in its right place, and the next member who books it.

## When it stops

It stops if a tool hangs at another place than the plan of the store says: the Coordinator then asks which is right. A tool that is out on loan gets its label when it comes back, and the work stays open until then.
```

## File in commit 2, made by implementer-2

**Changes: `src/store/places.ts`**

```ts
  'cordless drill': 'C5',
  'chop saw': 'C6',
  'hedge trimmer': 'C4',
  'lawn edger': 'C7',
```

No file goes away.

## Commit messages

Commit 1, mine, now. Stage everything under `.agent/plans/tiers/` and run `pnpm agent-tools:plans` first. Commit only if it shows no error.

```
Plan the places and labels of the four tools moved from shelf B

The meeting of 14 September gave up shelf B, but src/store/places.ts
still puts four tools there. The morning page of work plan 3 prints
those places. Work plan 5 mends the list; 6 and 7 check the labels and
replace the wrong ones, two tools each, since four would take 16 minutes.
Work plan 5 is given to implementer-2. The midpoint moves to work plan 6.
```

Commit 2, by implementer-2, in pull request `#C`:

```
Give the four tools moved from shelf B their places on shelf C

Drill C5, chop saw C6, hedge trimmer C4, lawn edger C7, as docs/store.md
has them. Shown by comparing all eight places in the two files.
```

## Who does what next

1. **implementer-2** starts work plan 5 once commit 1 is in, and sends me both comparisons, from before and after the change.
2. **Code Reviewer** reviews work plan 5 before `#C` opens. A Reviewer who did none of the work then checks its criterion against its proof.
3. **I** close work plan 5 when that holds, and give work plan 6 to implementer-2, then 7. If implementer-2 cannot make and stick labels by hand, they tell me now and I ask the desk for somebody who can.
4. **implementer-4** keeps work plan 3. They read the places from `src/store/places.ts` and copy none into `src/desk/morning.ts`. The week of comparison starts only after `#C` has merged, because earlier mornings would print wrong places.
5. **implementer-4** also tells me how work plan 3 stands. It was taken 13 minutes ago, against an estimate of 7 and a limit of 10. They finish what is in hand, and then I make the step back.
6. **The fourth work plan** goes on unchanged.
