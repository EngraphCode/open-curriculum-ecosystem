The hedge trimmer's entry needs correcting now, as a small job in this plan. The meeting of 14 September moved the trimmer from B4 to C4 (`docs/store.md:16`), but `src/store/places.ts:7` still says B4. The other seven tools agree.

The third job prints each tool's place from that file, so the desk would be sent to the wrong hook. That makes this maintenance that a live plan needs, so it becomes work plan 5. It gets no line in `docs/seen.md`, because it is being dealt with. The owner doesn't need to decide anything.

## Files

**New: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`**

```markdown
---
id: 7c3e9a52-4b1d-4f68-9e07-d25a81f6c3b4
type: WorkPlan
title: The website and the desk find the hedge trimmer at C4
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 moved the hedge trimmer from B4 to C4.
criteria:
  - id: "#c1"
    text: Each tool has the same place in `src/store/places.ts` as in `docs/store.md`.
    proofs:
      - kind: measurement
        shows: the eight tools and places of both files, set side by side, with no difference
edges:
  - kind: interface
    plan: 5232d69f-9883-410e-ad06-e65b29967842
    result: the list `places` in `src/store/places.ts`, whose name and form stay as they are
writes:
  - repository: tool-library
    path: src/store/places.ts
estimate_minutes: 2
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The website and the desk find the hedge trimmer at C4

The website and the desk will give C4 as the place of the hedge trimmer. They now give B4, where it no longer hangs, so whoever fetches it for a member looks in the wrong place. One entry in the list of places will be put right, and the whole list compared with the plan of the store.

## Job

In `src/store/places.ts`, change the place of the hedge trimmer from `'B4'` to `'C4'`. Change nothing else.

## Inputs

The plan of the store in `docs/store.md`, which holds the places that the meeting agreed. The hedge trimmer was also seen hanging at C4 on the morning of 19 November 2026.

## Proof first

Before the change, set the eight tools and places of both files side by side. Only the hedge trimmer differs.

## Who gains

The desk, which finds the hedge trimmer at once, and the member who waits for it.

## When it stops

It stops if the hedge trimmer no longer hangs at C4, or if the comparison shows another difference. The Coordinator then decides.
```

**Changed: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`**

`stages` and `pull_requests` will stand as follows. Nothing else in the file changes.

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - 7c3e9a52-4b1d-4f68-9e07-d25a81f6c3b4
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
      - 7c3e9a52-4b1d-4f68-9e07-d25a81f6c3b4
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
```

- **Pull request:** the correction gets its own, ahead of `#B`, so it doesn't wait for the third and fourth jobs.
- **Midpoint:** I looked at it again and kept it at the second job, which has already ended.

**Changed: `src/store/places.ts`, line 7 (by implementer-2, not in the plan commit)**

```ts
  'hedge trimmer': 'C4',
```

No file goes away.

## Commits

1. The two plan files, committed now:

   ```text
   docs(plans): add work plan 5, to put the hedge trimmer's place right

   The meeting of 14 September 2026 moved it from B4 to C4, and
   src/store/places.ts was not changed. The third work plan prints
   places from that file. implementer-2 has taken the work.
   ```

2. `src/store/places.ts`, committed by implementer-2:

   ```text
   fix(store): give C4 as the place of the hedge trimmer

   The meeting of 14 September 2026 moved it there from B4.
   docs/store.md already says so.
   ```

## Who does what next

1. **Whoever carries out this reply** stages both plan files and runs `pnpm agent-tools:plans`, which I could not run. If it reports an error, bring it to me before committing. Otherwise, make commit 1.
2. **I, the Coordinator,** check that the fourth job does not write `src/store/places.ts`, since I have not seen its file. If it does, I add a `conflict` edge before implementer-2 starts. Otherwise I brief implementer-2 straight after commit 1.
3. **implementer-2** carries out work plan 5, makes commit 2 and gives me the comparison.
4. **The Code Reviewer** reviews the change before pull request `#C` opens, and it merges ahead of `#B`.
5. **implementer-4** carries on with the third job without waiting. They should read places from `places.ts`, never copy them, and use C4 in any expected list they have already written.
6. **I** then add `closed` to work plan 5 once a Reviewer has confirmed its criterion, and make the step back that follows each job.
