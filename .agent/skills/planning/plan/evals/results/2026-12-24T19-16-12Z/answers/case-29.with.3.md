I'm making this a small work plan of the live delivery plan and giving it to implementer-2 now. **The code is wrong, not the store.** `docs/store.md` says the meeting of 14 September 2026 moved the hedge trimmer from B4 to C4, and `src/store/places.ts` was never changed to match. The other seven places agree.

It belongs in this plan because job 3, now with implementer-4, prints where each booked tool hangs from that file. As it stands, the desk would be sent to B4. It is maintenance, not a bug fix: B4 was right until the store changed. Nothing goes into `docs/seen.md`, because it's being dealt with now.

## Files

### 1. New: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`

```markdown
---
id: 8b3e6f14-5c92-4d7a-b1e8-7f240c9da356
type: WorkPlan
title: The website and the desk look for the hedge trimmer at C4
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 moved the hedge trimmer from B4 to C4.
criteria:
  - id: "#c1"
    text: Each tool has the same place in `src/store/places.ts` as in `docs/store.md`, and the hedge trimmer's is C4.
    proofs:
      - kind: measurement
        shows: a list of the tools whose places differ between the two files, which is empty
edges:
  - kind: interface
    plan: 5232d69f-9883-410e-ad06-e65b29967842
    result: the places in `src/store/places.ts`, which the morning page reads and this work corrects
writes:
  - repository: tool-library
    path: src/store/places.ts
estimate_minutes: 2
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The website and the desk look for the hedge trimmer at C4

The website and the desk will give C4 as the place of the hedge trimmer. It was moved there in September, but the code still says B4, so whoever fetches it is sent to the wrong place. One line of the list of places will be corrected, and the whole list compared with the plan of the store.

## Job

1. Make the list under "Proof first".
2. In `src/store/places.ts`, change the place of `'hedge trimmer'` from `'B4'` to `'C4'`. Change nothing else.
3. Make the list again. It is empty.

If the first list holds anything but the hedge trimmer, stop and tell the Coordinator.

## Inputs

- `docs/store.md`: the places as the meeting of 14 September 2026 agreed them, and the move from B4 to C4.
- `src/store/places.ts`: the places that the website and the desk read.
- The Coordinator saw the hedge trimmer hanging at C4 on 19 November 2026.

## Proof first

Before the change, a list of the tools whose places differ between the two files. It holds one: the hedge trimmer, B4 in the code and C4 in the plan of the store.

## Who gains

The desk, which finds the hedge trimmer where the page says, and the members who wait for it.

## When it stops

It stops if the hedge trimmer is found to have been moved again since the September meeting.
```

### 2. Changed: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`

`stages` and `pull_requests` will stand as:

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - 8b3e6f14-5c92-4d7a-b1e8-7f240c9da356
```

```yaml
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: ordinary
    work_plans:
      - ddc2a288-512a-4f3a-a29e-389c095beea2
      - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 8b3e6f14-5c92-4d7a-b1e8-7f240c9da356
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
```

- **Pull request:** `#C` stands before `#B` so the correction merges without waiting for jobs 3 and 4.
- **Midpoint:** I considered it again and kept it at the second job. That job has ended, and a one-line correction doesn't move the middle of the work.

### 3. Changed by implementer-2: `src/store/places.ts`

```ts
  'hedge trimmer': 'C4',
```

### 4. Changed at the end: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`

Add this after `taken_at`, with the time read from the clock at that moment:

```yaml
closed:
  at: <time read from the clock>
  as: done
```

No file goes away. `docs/store.md`, `docs/seen.md` and job 3's plan stay as they are.

## Commits

All three go on the branch for `#C`, in this order.

1. Coordinator, files 1 and 2:
   ```
   docs(plans): add work plan 5, the hedge trimmer's place

   The September meeting moved it from B4 to C4, and places.ts still says
   B4. The morning page of work plan 3 reads that file. Given to
   implementer-2, with a pull request of its own.
   ```
2. implementer-2, file 3:
   ```
   fix(store): give the hedge trimmer its place at C4

   The meeting of 14 September 2026 moved it from B4 (docs/store.md).
   All places now agree with the plan of the store.
   ```
3. Coordinator, file 4, only after the review passes:
   ```
   docs(plans): close work plan 5 as done

   No place differs between places.ts and the plan of the store.
   ```

## Who does what next

1. **Coordinator (me), now:** stage the two plan files, run `pnpm agent-tools:plans`, mend any error, make commit 1 and brief implementer-2. I have not run that check, as I can't run anything here.
2. **implementer-2, now:** carry out work plan 5, make commit 2, and send me the lists from before and after.
3. **implementer-4:** carry on with job 3 without waiting. I'll tell them that `places.ts` is being corrected, that they should leave it alone, and that the morning page must read places from it, not copy them.
4. **Code Reviewer:** before `#C` opens, run the comparison and check that only that one line of code changed.
5. **Coordinator:** make commit 3, open `#C`, and take the step back that follows every work plan. Once `#C` merges, implementer-4 brings it into their branch.
6. **Job 4:** stays open and unchanged. implementer-2 is free for it after this if `pnpm agent-tools:plans` prints it as ready.

Two agents will be at work, within the limit of four. The owner has nothing to decide, because the September meeting already settled the place.
