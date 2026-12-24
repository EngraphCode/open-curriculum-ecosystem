I compared all of `src/store/places.ts` with `docs/store.md`, and the hedge trimmer is one of four tools with an old place. The meeting of 14 September 2026 gave up shelf B, but the code still has the cordless drill at B1, the chop saw at B2, the hedge trimmer at B4 and the lawn edger at B5.

**Decision:** this becomes two maintenance work plans in `no-waiting-1`.
- **Why here:** the third job prints its morning page from these places, so this plan needs them right. The meeting has already agreed the places, so no new yes is needed.
- **Why two:** the desk scans each tool's label for its place, so labels may need replacing too. Four labels at four minutes each is 16 minutes, over the ten-minute limit. Each job takes two tools and does code and labels together, so they stay in step.
- **Not yet known:** nobody has checked what the labels say now. Each job starts by reading them.

`docs/seen.md` gets no line, because the plans now hold this. `docs/store.md` is already right.

## Files

### Changed: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`

From `stages` to `edges`, the front matter will stand as below. The midpoint moves to the third of what are now six jobs. The new pull request merges before `#B`, so the morning page starts with the right places.

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - 7b1e4c92-3d5a-4f08-9c61-e2a7d08b54f3
    - c84f20d6-91ab-4e37-b5d2-06f9a13e7c48
midpoint: 5232d69f-9883-410e-ad06-e65b29967842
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
      - 7b1e4c92-3d5a-4f08-9c61-e2a7d08b54f3
      - c84f20d6-91ab-4e37-b5d2-06f9a13e7c48
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
edges: []
```

### New: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`

```markdown
---
id: 7b1e4c92-3d5a-4f08-9c61-e2a7d08b54f3
type: WorkPlan
title: The cordless drill and the chop saw are found where they hang
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: The code and the label on the tool both give C5 for the cordless drill and C6 for the chop saw, and each tool hangs there.
    proofs:
      - kind: measurement
        shows: for each of the two tools, the place in the code, the place on the label and the hook it hangs on, all three the same as in docs/store.md
edges:
  - kind: interface
    plan: 5232d69f-9883-410e-ad06-e65b29967842
    result: the places in src/store/places.ts, which the morning page reads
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

# The cordless drill and the chop saw are found where they hang

The website and the desk will give the right place for the cordless drill and the chop saw. Both moved when shelf B was given up, but the code still sends people to the old shelf. The two places in the code will be put right, and any label that still shows an old place will be replaced.

## Job

1. Read the label on each of the two tools, and see where each hangs.
2. In `src/store/places.ts`, change the cordless drill from B1 to C5 and the chop saw from B2 to C6.
3. Make and stick on a new label for each of the two whose label does not show its new place.

## Inputs

The agreed places in `docs/store.md`, which also says that a label takes about four minutes. The estimate is two labels and one minute for the code.

## Proof first

A list of the two tools with the agreed place, the place in the code, the place on the label and the hook, filled in before anything is changed.

## Who gains

Members and the desk, who go straight to the tool, and whoever builds the morning page, which prints these places.

## When it stops

It stops if either tool does not hang where the meeting put it. The Coordinator then asks the desk which place is right.
```

### New: `.agent/plans/tiers/work-plans/no-waiting-1-06.md`

```markdown
---
id: c84f20d6-91ab-4e37-b5d2-06f9a13e7c48
type: WorkPlan
title: The hedge trimmer and the lawn edger are found where they hang
number: 6
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: The code and the label on the tool both give C4 for the hedge trimmer and C7 for the lawn edger, and each tool hangs there.
    proofs:
      - kind: measurement
        shows: for each of the two tools, the place in the code, the place on the label and the hook it hangs on, all three the same as in docs/store.md
edges:
  - kind: conflict
    plan: 7b1e4c92-3d5a-4f08-9c61-e2a7d08b54f3
    result: both change src/store/places.ts
  - kind: interface
    plan: 5232d69f-9883-410e-ad06-e65b29967842
    result: the places in src/store/places.ts, which the morning page reads
writes:
  - repository: tool-library
    path: src/store/places.ts
  - repository: tool-library
    search: the labels on the hedge trimmer and the lawn edger, in the store
estimate_minutes: 9
---

# The hedge trimmer and the lawn edger are found where they hang

The website and the desk will give the right place for the hedge trimmer and the lawn edger. Both moved when shelf B was given up, but the code still sends people to the old shelf. The two places in the code will be put right, and any label that still shows an old place will be replaced.

## Job

1. Read the label on each of the two tools, and see where each hangs.
2. In `src/store/places.ts`, change the hedge trimmer from B4 to C4 and the lawn edger from B5 to C7.
3. Make and stick on a new label for each of the two whose label does not show its new place.

## Inputs

The agreed places in `docs/store.md`, which also says that a label takes about four minutes. The estimate is two labels and one minute for the code.

## Proof first

A list of the two tools with the agreed place, the place in the code, the place on the label and the hook, filled in before anything is changed.

## Who gains

Members and the desk, who go straight to the tool, and whoever builds the morning page, which prints these places.

## When it stops

It stops if either tool does not hang where the meeting put it. The Coordinator then asks the desk which place is right.
```

No file goes away. `src/store/places.ts` does not change in this commit; the two jobs change it.

## Commit

One commit now, with these three files. Stage them, run `pnpm agent-tools:plans`, and mend any error before committing.

```text
docs(plans): add two jobs that put right the places of four tools

Shelf B was given up on 14 September 2026, but src/store/places.ts still
has four tools there. The morning page of the third job reads that file.
Code and labels together are over ten minutes, so the work is two jobs of
two tools each. They share pull request #C, which merges before #B.
The midpoint moves to the third job, now that there are six.
implementer-2 takes the fifth job.
```

## Who does what next

1. **implementer-2** starts job 5 once this commit is in. If they cannot make or stick on labels themselves, they ask the desk to do it and check the result.
2. **implementer-4** carries on with job 3. The page must read the places from `src/store/places.ts` and not copy them. The week of proof starts only after `#C` has merged.
3. **Coordinator (me)** sends implementer-4 that message now. Job 3 was taken at 08:52 with an estimate of 7 minutes, so it has passed the ten-minute tripwire. They finish what is in hand, then I make the step back.
4. **Coordinator**, when job 5 ends, makes its step back, closes it and gives job 6 to implementer-2. The two jobs change the same file, so they do not run together.
5. **Code Reviewer** reviews both jobs before `#C` opens. A **Reviewer** who did none of the work checks each criterion against its proof before I close either job.
