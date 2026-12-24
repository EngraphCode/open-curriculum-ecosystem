The hedge trimmer isn't the only one. The meeting of 14 September gave up shelf B, but `src/store/places.ts` still has four tools there:

| Tool | In the code | Agreed place |
| --- | --- | --- |
| cordless drill | B1 | C5 |
| chop saw | B2 | C6 |
| hedge trimmer | B4 | C4 |
| lawn edger | B5 | C7 |

Work plan 3 prints where each booked tool hangs, so it would send the desk to an empty shelf. **This is maintenance that our live plan needs, so it becomes work in this plan.**

Four labels at about four minutes each take 16 minutes, over the ten-minute limit for one work plan. I split the work into workshop tools and garden tools, and each plan covers both place and label. That makes six work plans, within the limit of 12.

`docs/seen.md` gets no line, because this is being dealt with. `docs/store.md` is already right. The implementer changes `places.ts`, not this commit.

## Files

### Changed: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`

`stages`, `midpoint` and `pull_requests` will stand as follows, and nothing else changes:

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - 7c1e94b3-5a2d-4f86-9b07-e3d861fa4c25
    - b86f03d9-e417-4c5a-8d92-16a7fc5be038
midpoint: 7c1e94b3-5a2d-4f86-9b07-e3d861fa4c25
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
      - 7c1e94b3-5a2d-4f86-9b07-e3d861fa4c25
      - b86f03d9-e417-4c5a-8d92-16a7fc5be038
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
```

- **Pull request:** `#C` merges before `#B`, so the morning page never goes live with the wrong places.
- **Midpoint:** it moves to work plan 5, which should be the third of six to end, because work plan 3's proof takes a week.

### New: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`

```markdown
---
id: 7c1e94b3-5a2d-4f86-9b07-e3d861fa4c25
type: WorkPlan
title: The drill and the chop saw are listed and labelled where they hang
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: The cordless drill has the place C5 and the chop saw the place C6, in `src/store/places.ts`, on the label and in the store.
    proofs:
      - kind: measurement
        shows: a list of the two tools with the place in the file, on the label and in the store, which reads C5 three times for the drill and C6 three times for the chop saw
edges: []
writes:
  - repository: tool-library
    path: src/store/places.ts
  - repository: tool-library
    search: the labels on the cordless drill and the chop saw, in the store
estimate_minutes: 9
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The drill and the chop saw are listed and labelled where they hang

The website and the desk will find the cordless drill and the chop saw on shelf C, where they were moved. The code still puts them on shelf B, which the library has given up, so the desk would look for a booked tool in the wrong place. One person will correct the two places in the code, and replace each label that still shows the old one.

## Job

1. Make the list under "Proof first".
2. In `src/store/places.ts`, change `'cordless drill'` from `'B1'` to `'C5'`, and `'chop saw'` from `'B2'` to `'C6'`.
3. Make and stick on a new label for each of the two tools whose label does not show its new place.
4. Fill in the list again.

## Inputs

- [The plan of the store](../../../../docs/store.md) gives the agreed places, and says that a label takes about four minutes.
- `src/store/places.ts`: change only the two places. The morning page of booked tools reads this file, so its names and its form stay as they are.

## Proof first

A list of the two tools, with the place in the file, on the label and in the store, filled in before anything is changed. The file fails it now, with B1 and B2.

## Who gains

The desk, which goes straight to the tool, and members, who do not wait while it is looked for.

## When it stops

It stops if either tool does not hang where the plan of the store says. The Coordinator then asks which of the two is right.
```

### New: `.agent/plans/tiers/work-plans/no-waiting-1-06.md`

```markdown
---
id: b86f03d9-e417-4c5a-8d92-16a7fc5be038
type: WorkPlan
title: The hedge trimmer and the lawn edger are listed and labelled where they hang
number: 6
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: The hedge trimmer has the place C4 and the lawn edger the place C7, in `src/store/places.ts`, on the label and in the store.
    proofs:
      - kind: measurement
        shows: a list of the two tools with the place in the file, on the label and in the store, which reads C4 three times for the hedge trimmer and C7 three times for the lawn edger
edges:
  - kind: conflict
    plan: 7c1e94b3-5a2d-4f86-9b07-e3d861fa4c25
    result: both change `src/store/places.ts`
writes:
  - repository: tool-library
    path: src/store/places.ts
  - repository: tool-library
    search: the labels on the hedge trimmer and the lawn edger, in the store
estimate_minutes: 9
---

# The hedge trimmer and the lawn edger are listed and labelled where they hang

The website and the desk will find the hedge trimmer and the lawn edger on shelf C, where they were moved. The code still puts them on shelf B, which the library has given up, so the desk would look for a booked tool in the wrong place. One person will correct the two places in the code, and replace each label that still shows the old one.

## Job

1. Make the list under "Proof first".
2. In `src/store/places.ts`, change `'hedge trimmer'` from `'B4'` to `'C4'`, and `'lawn edger'` from `'B5'` to `'C7'`.
3. Make and stick on a new label for each of the two tools whose label does not show its new place.
4. Fill in the list again.

## Inputs

- [The plan of the store](../../../../docs/store.md) gives the agreed places, and says that a label takes about four minutes.
- `src/store/places.ts`: change only the two places. The morning page of booked tools reads this file, so its names and its form stay as they are.
- On the morning of 19 November 2026 the Coordinator saw the hedge trimmer at C4.

## Proof first

A list of the two tools, with the place in the file, on the label and in the store, filled in before anything is changed. The file fails it now, with B4 and B5.

## Who gains

The desk, which goes straight to the tool, and members, who do not wait while it is looked for.

## When it stops

It stops if either tool does not hang where the plan of the store says. The Coordinator then asks which of the two is right.
```

## Commits

**1. Now, with the three files above.** Stage everything under `.agent/plans/tiers/`, then run `pnpm agent-tools:plans`. I have not been able to run it. Commit only if it shows no error.

```text
Plan the correction of the four tools moved off shelf B

The meeting of 14 September 2026 moved the cordless drill, chop saw,
hedge trimmer and lawn edger to shelf C. src/store/places.ts still has
them on shelf B, and the morning page of work plan 3 reads it.

Add work plans 5 and 6, split because four labels take 16 minutes.
Their pull request, #C, merges before #B. The midpoint moves to work
plan 5. Give work plan 5 to implementer-2.
```

**2. By implementer-2, when work plan 5's proof passes:**

```text
Put the cordless drill at C5 and the chop saw at C6

They were moved when shelf B was given up. The labels show the same.
```

**3. By the implementer of work plan 6, when its proof passes:**

```text
Put the hedge trimmer at C4 and the lawn edger at C7

They were moved when shelf B was given up. The labels show the same.
```

## Who does what next

- **implementer-2** starts work plan 5 once commit 1 is in, and sends me the list from before and after. They then take work plan 6 if they are still free. The two must not run at once, because both change `places.ts`.
- **implementer-4** carries on with work plan 3 and does not edit `places.ts`. They read places from that file rather than copying them, and start the week of measurement only after `#C` has merged.
- **I (Coordinator)** brief both of them now. I also check whether work plan 4, whose file I could not see, writes to `places.ts`. If it does, it needs a conflict edge with 5 and 6. I take the midpoint step back when work plan 5 ends.
- **The Code Reviewer** reviews work plans 5 and 6 before `#C` opens. A Reviewer who did none of the work checks each criterion against its proof before I close either plan as done.

The owner has nothing to decide, because the meeting already agreed the places.
