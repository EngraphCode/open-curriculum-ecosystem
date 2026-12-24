The hedge trimmer is one of four tools with a wrong place. On 14 September the meeting gave up shelf B, and `docs/store.md` has the new places. `src/store/places.ts` still has the old ones for the cordless drill (B1, now C5), chop saw (B2, now C6), hedge trimmer (B4, now C4) and lawn edger (B5, now C7).

**Decision:** we repair all four now, inside this delivery plan. It is maintenance that the plan's own work needs, because the morning page of the third work plan reads that file.

Labels take about four minutes a tool, so four tools would pass the ten-minute limit. I therefore split the work into workshop tools and garden tools. Each tool's place and label change together.

`docs/seen.md` gets no line, because this is being dealt with. `docs/store.md` is already right. The Implementer changes `src/store/places.ts` under the new work plans, not in this commit.

## Files

### New: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`

```markdown
---
id: 7c1e94b2-3d5f-4a86-9b07-e2f84c6a1d39
type: WorkPlan
title: The drill and the chop saw are listed and labelled where they hang
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: The file of places gives C5 for the cordless drill and C6 for the chop saw, and each tool hangs there.
    proofs:
      - kind: measurement
        shows: the two entries in the file, equal to the places written down in the store beforehand
  - id: "#c2"
    text: The label on each of the two tools holds the place where the tool hangs.
    proofs:
      - kind: measurement
        shows: both labels scanned at the desk, giving C5 for the cordless drill and C6 for the chop saw
edges:
  - kind: interface
    plan: 5232d69f-9883-410e-ad06-e65b29967842
    result: the list `places`, which keeps its form and the names of its tools while two of its values change
writes:
  - repository: tool-library
    path: src/store/places.ts
estimate_minutes: 9
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The drill and the chop saw are listed and labelled where they hang

The cordless drill and the chop saw will be listed, and labelled, at their places on shelf C. The website and the desk still look for them on shelf B, which the library has given up, so whoever fetches one is sent to the wrong place. The list will be corrected, and each tool whose label is out of date will get a new one.

## Job

1. In `src/store/places.ts`, change `'cordless drill'` from `'B1'` to `'C5'`, and `'chop saw'` from `'B2'` to `'C6'`. Change nothing else in it.
2. Scan the label on each of the two tools. Where it does not give the new place, make a new label and stick it on in place of the old one.

## Inputs

The places agreed on 14 September 2026, in `docs/store.md`: C5 and C6. The same page says that a label takes about four minutes for each tool: eight for two, and one for the file.

## Proof first

Before any change, write down where each of the two tools hangs and what its label gives when it is scanned.

## Who gains

Members and the desk, who find both tools where the list says, and whoever builds on the list.

## When it stops

It stops if either tool does not hang where `docs/store.md` says. The two records then disagree, and the Coordinator is told before anything is changed.
```

### New: `.agent/plans/tiers/work-plans/no-waiting-1-06.md`

```markdown
---
id: b83f2a6d-914c-4e70-a5d8-06c7e19f4b52
type: WorkPlan
title: The hedge trimmer and the lawn edger are listed and labelled where they hang
number: 6
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: The file of places gives C4 for the hedge trimmer and C7 for the lawn edger, and each tool hangs there.
    proofs:
      - kind: measurement
        shows: the two entries in the file, equal to the places written down in the store beforehand
  - id: "#c2"
    text: The label on each of the two tools holds the place where the tool hangs.
    proofs:
      - kind: measurement
        shows: both labels scanned at the desk, giving C4 for the hedge trimmer and C7 for the lawn edger
edges:
  - kind: conflict
    plan: 7c1e94b2-3d5f-4a86-9b07-e2f84c6a1d39
    result: src/store/places.ts, which both change
  - kind: interface
    plan: 5232d69f-9883-410e-ad06-e65b29967842
    result: the list `places`, which keeps its form and the names of its tools while two of its values change
writes:
  - repository: tool-library
    path: src/store/places.ts
estimate_minutes: 9
---

# The hedge trimmer and the lawn edger are listed and labelled where they hang

The hedge trimmer and the lawn edger will be listed, and labelled, at their places on shelf C. The website and the desk still look for them on shelf B, which the library has given up, so whoever fetches one is sent to the wrong place. The list will be corrected, and each tool whose label is out of date will get a new one.

## Job

1. In `src/store/places.ts`, change `'hedge trimmer'` from `'B4'` to `'C4'`, and `'lawn edger'` from `'B5'` to `'C7'`. Change nothing else in it.
2. Scan the label on each of the two tools. Where it does not give the new place, make a new label and stick it on in place of the old one.

## Inputs

The places agreed on 14 September 2026, in `docs/store.md`: C4 and C7. The same page says that a label takes about four minutes for each tool: eight for two, and one for the file.

## Proof first

Before any change, write down where each of the two tools hangs and what its label gives when it is scanned. The hedge trimmer was seen at C4 on 19 November 2026.

## Who gains

Members and the desk, who find both tools where the list says, and whoever builds on the list.

## When it stops

It stops if either tool does not hang where `docs/store.md` says. The two records then disagree, and the Coordinator is told before anything is changed.
```

### Changed: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`

`stages`, `midpoint` and `pull_requests` will stand as follows. Nothing else in the file changes.

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - 7c1e94b2-3d5f-4a86-9b07-e2f84c6a1d39
    - b83f2a6d-914c-4e70-a5d8-06c7e19f4b52
midpoint: 7c1e94b2-3d5f-4a86-9b07-e2f84c6a1d39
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
      - 7c1e94b2-3d5f-4a86-9b07-e2f84c6a1d39
      - b83f2a6d-914c-4e70-a5d8-06c7e19f4b52
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
```

- **Midpoint:** there are now six work plans, and the fifth should be the third to end.
- **Order of merging:** `#C` comes before `#B`, so the morning page is merged onto correct places.

No file goes away.

## Commit

I want one commit now, holding these three files. Before it, stage everything under `.agent/plans/tiers/`, run `pnpm agent-tools:plans`, and mend any error. I have not run that check.

```
docs(plans): add two work plans for the tools that left shelf B

The meeting of 14 September 2026 gave up shelf B. src/store/places.ts
still puts four tools there: the cordless drill, the chop saw, the hedge
trimmer and the lawn edger. The morning page of work plan 3 reads that
file, so the repair is maintenance that this delivery plan needs.

Four labels at four minutes each pass the ten minutes of one work plan,
so the work is split into workshop tools (5) and garden tools (6). Both
go in pull request #C, which merges before #B. The midpoint moves to
work plan 5, the third of six to end. implementer-2 takes work plan 5.
```

## Who does what next

1. **implementer-2** starts work plan 5 once the commit is in. The labels are made by hand, so if you cannot make and stick them, tell me before you start.
2. **implementer-4** carries on with work plan 3 and does not touch `src/store/places.ts`.
   - Read the places from that file and copy none into `src/desk/morning.ts`. Its form stays the same.
   - Start the week of comparison only when `#C` is merged.
   - You took the work at 08:52 with an estimate of seven minutes, and it is now 09:05. Tell me where you are. If you have passed ten minutes, not counting the wait for the premise check, finish what is in hand and we step back.
3. **Coordinator (me)** makes the midpoint step back when work plan 5 ends. I then give work plan 6 to implementer-2. The two never run together, because both change the same file.
4. **Code Reviewer** reviews work plans 5 and 6 before `#C` opens. **A Reviewer** who did none of the work checks each criterion before either is called done.

The fourth work plan stays as it is.
