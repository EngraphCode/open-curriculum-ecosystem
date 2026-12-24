The trimmer hangs in the right place, and `src/store/places.ts` is out of date. The meeting of 14 September 2026 gave up shelf B and moved four tools to shelf C (`docs/store.md`), but the file still has all four on B.

| Tool | File says | Agreed place |
| --- | --- | --- |
| cordless drill | B1 | C5 |
| chop saw | B2 | C6 |
| hedge trimmer | B4 | C4 |
| lawn edger | B5 | C7 |

**Decision:** this becomes three work plans under `no-waiting-1`.
- **Maintenance:** the store changed, and nobody will be able to do anything new.
- **Why this plan:** its third job prints places from this file. The labels matter too, because a returned tool is hung where its label says.
- **Too big to do now as one job:** the file takes about 4 minutes. Four labels at 4 minutes each take 16, so they are split into two jobs.
- **Room and agreement:** the plan goes from four work plans to seven, of at most twelve. The strategic plan above it is agreed, so no new yes is needed.

I have seen only the trimmer. The other three places come from `docs/store.md`, and nobody has checked the labels, so each job checks first.

## Commit 1: the Coordinator, now

### New: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`

```markdown
---
id: 8e3b6f14-92d7-4c5a-b1e8-47f0a6c93d25
type: WorkPlan
title: The website and the desk read the right place for every tool
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: Each of the eight tools has the same place in `src/store/places.ts` as in `docs/store.md`.
    proofs:
      - kind: measurement
        shows: the two lists side by side, eight tools in each, and no place that differs
edges:
  - kind: interface
    plan: 5232d69f-9883-410e-ad06-e65b29967842
    result: the list `places` in `src/store/places.ts`, whose name, form and tool names stay as they are
writes:
  - repository: tool-library
    path: src/store/places.ts
estimate_minutes: 4
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The website and the desk read the right place for every tool

The file from which the website and the desk read where each tool hangs will agree with the store again. It still puts four tools on shelf B, which was given up in September, so whoever follows it looks on a shelf that is no longer used. The page that the desk will print each morning reads the same file. The four places are first checked in the store, and then written into the file.

## Job

1. Look in the store where the cordless drill, the chop saw, the hedge trimmer and the lawn edger hang, and compare that with Inputs.
2. In `src/store/places.ts`, change the places of these four tools to those in Inputs. Change nothing else.
3. Compare all eight tools in the file with the table in `docs/store.md`.

## Inputs

- `docs/store.md`, the places as the meeting of 14 September 2026 agreed them: cordless drill C5, chop saw C6, hedge trimmer C4, lawn edger C7.
- `src/store/places.ts`, which now gives B1, B2, B4 and B5 for them, in that order.
- The Coordinator saw the hedge trimmer at C4 on 19 November 2026. Nobody has yet checked the other three.

## Proof first

Write the two lists side by side before the change. Four places differ, those of the tools named in Inputs, and the other four agree.

## Who gains

The desk and the members, who find a tool where the website says it hangs, and the Implementer of the third work plan, whose morning page prints these places.

## When it stops

It stops if one of the four tools that is in the store hangs anywhere but at its place in Inputs. The store and its plan then disagree, and the Coordinator is told. A tool that is out on loan does not stop it.
```

### New: `.agent/plans/tiers/work-plans/no-waiting-1-06.md`

```markdown
---
id: c47d1a90-5e2b-4f86-9a3d-0b8e72f5164c
type: WorkPlan
title: The labels of the hedge trimmer and the cordless drill show their new places
number: 6
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: The label on the hedge trimmer holds C4, and the label on the cordless drill holds C5.
    proofs:
      - kind: measurement
        shows: the place that a scan at the desk gives for each of the two tools, C4 and C5
edges: []
writes:
  - repository: tool-library
    search: the labels on the hedge trimmer and the cordless drill, in the store. No file changes but this plan, when it ends
estimate_minutes: 8
---

# The labels of the hedge trimmer and the cordless drill show their new places

The labels on two tools will hold the places where the tools now hang. Both tools were moved when shelf B was given up in September. The desk scans the label when a tool comes back, so an old label sends the tool to a shelf that is no longer used, and the next member waits while it is looked for. Each label is scanned first, and one that is out of date is made again and stuck on by hand.

## Job

1. Scan the labels of both tools at the desk, and write down the place that each gives.
2. For each that does not give its place in Inputs, make a new label with that place, and stick it on in place of the old one.
3. Scan both again, and hang each tool at its place.

## Inputs

- `docs/store.md`, the places as the meeting of 14 September 2026 agreed them: hedge trimmer C4, cordless drill C5.
- The same page: a label takes about four minutes to make and stick on.

## Proof first

The two places that the first scan gives, written down before any label is made.

## Who gains

The desk, which hangs a returned tool in the right place, and the next member, who does not wait while it is looked for.

## When it stops

It ends at once, as done, if both labels already hold the new places. If a tool is out on loan, the other is done, and the Coordinator is told. The work then stays open until the tool is back.
```

### New: `.agent/plans/tiers/work-plans/no-waiting-1-07.md`

```markdown
---
id: 2f96e8b3-7a41-4d0c-8c5f-d13b94a7e068
type: WorkPlan
title: The labels of the chop saw and the lawn edger show their new places
number: 7
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: The label on the chop saw holds C6, and the label on the lawn edger holds C7.
    proofs:
      - kind: measurement
        shows: the place that a scan at the desk gives for each of the two tools, C6 and C7
edges: []
writes:
  - repository: tool-library
    search: the labels on the chop saw and the lawn edger, in the store. No file changes but this plan, when it ends
estimate_minutes: 8
---

# The labels of the chop saw and the lawn edger show their new places

The labels on two tools will hold the places where the tools now hang. Both tools were moved when shelf B was given up in September. The desk scans the label when a tool comes back, so an old label sends the tool to a shelf that is no longer used, and the next member waits while it is looked for. Each label is scanned first, and one that is out of date is made again and stuck on by hand.

## Job

1. Scan the labels of both tools at the desk, and write down the place that each gives.
2. For each that does not give its place in Inputs, make a new label with that place, and stick it on in place of the old one.
3. Scan both again, and hang each tool at its place.

## Inputs

- `docs/store.md`, the places as the meeting of 14 September 2026 agreed them: chop saw C6, lawn edger C7.
- The same page: a label takes about four minutes to make and stick on.

## Proof first

The two places that the first scan gives, written down before any label is made.

## Who gains

The desk, which hangs a returned tool in the right place, and the next member, who does not wait while it is looked for.

## When it stops

It ends at once, as done, if both labels already hold the new places. If a tool is out on loan, the other is done, and the Coordinator is told. The work then stays open until the tool is back.
```

### Changed: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`

Lines 28 to 47, from `stages` to `edges`, will read:

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - 8e3b6f14-92d7-4c5a-b1e8-47f0a6c93d25
    - c47d1a90-5e2b-4f86-9a3d-0b8e72f5164c
    - 2f96e8b3-7a41-4d0c-8c5f-d13b94a7e068
midpoint: 8e3b6f14-92d7-4c5a-b1e8-47f0a6c93d25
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
      - 8e3b6f14-92d7-4c5a-b1e8-47f0a6c93d25
  - id: "#D"
    repository: tool-library
    risk: plain
    work_plans:
      - c47d1a90-5e2b-4f86-9a3d-0b8e72f5164c
      - 2f96e8b3-7a41-4d0c-8c5f-d13b94a7e068
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
edges: []
```

At the end of the page, after "When it stops", add:

```markdown

## Settled here

Work plans 5 to 7 put right the places and the labels of the four tools that left shelf B in September. They stand here because the morning page of the third work plan sends the desk to those places. The places have a pull request of their own, which merges before the morning page and does not wait for the labels.
```

### Message

```text
Plan the correction of four tool places and their labels

The meeting of 14 September 2026 gave up shelf B, but
src/store/places.ts still puts four tools there. The hedge trimmer was
seen at C4 on 19 November, as docs/store.md says.

Add work plans 5 to 7 to no-waiting-1, whose morning page reads these
places: one for the file, two for the labels. Move the midpoint to work
plan 5, the fourth of seven expected to end. Give work plan 5 to
implementer-2.
```

## Commit 2: implementer-2, in pull request #C

### Changed: `src/store/places.ts`, lines 5 to 8

```ts
  'cordless drill': 'C5',
  'chop saw': 'C6',
  'hedge trimmer': 'C4',
  'lawn edger': 'C7',
```

### Message

Use this message only if the checks went as it says:

```text
Correct the places of the four tools that left shelf B

The website and the desk read these places. They now match
docs/store.md, as the meeting of 14 September 2026 agreed.

Shown by: the two lists side by side. Four of eight places differed
before, and none does now.
Checked by: the Code Reviewer.
```

## Commits 3 to 5: ending each job

Once somebody who did none of the work has read the criterion and its proof, the job's Implementer adds this after `taken_at`, with the time from the clock:

```yaml
closed:
  at: <the time on the clock>
  as: done
```

The messages, with 3 in #C and 4 and 5 in #D:

```text
Close work plan 5: the places match the plan of the store
```
```text
Close work plan 6: the trimmer and drill labels scan as C4 and C5
```
```text
Close work plan 7: the chop saw and edger labels scan as C6 and C7
```

`docs/seen.md` gets no line, because the work now has a plan. `docs/store.md` is already right.

## Who does what next

1. **Coordinator (me):** stage commit 1, run the plans command on it, mend any error and commit. I could not run it here. I also wrote the three new `id`s by hand, not with `uuidgen`.
2. **implementer-2:** start work plan 5 once commit 1 is in. When it has ended, take 6, then 7, writing `taken_by` and `taken_at` each time. If another agent comes free, it can take 7 at the same time as 6.
3. **implementer-4:** carry on with work plan 3, and leave `places.ts` alone. Read the places from it and copy none, and compare no morning with the shelf until #C is merged. Also tell me how it stands: it was taken 13 minutes ago, against an estimate of 7.
4. **Code Reviewer:** review each of the three jobs before its pull request opens. #C merges first, and must be in before #B.
5. **Coordinator (me):** take a step back after each job. The one after work plan 5 is also the midpoint. The fourth job stays as it is.

The owner has nothing to decide.
