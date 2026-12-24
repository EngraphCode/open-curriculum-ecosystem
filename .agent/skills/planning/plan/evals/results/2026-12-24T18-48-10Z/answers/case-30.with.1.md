I compared `src/store/places.ts` with `docs/store.md`. **Four places in the code are out of date, not one**, because the meeting of 14 September gave up shelf B and the file was never changed:

| Tool | In the code | Agreed place |
| --- | --- | --- |
| hedge trimmer | B4 | C4 |
| lawn edger | B5 | C7 |
| cordless drill | B1 | C5 |
| chop saw | B2 | C6 |

**Decision:** this becomes maintenance inside the live delivery plan, because the third job prints these places each morning. Four labels at about four minutes each make 16 minutes before any code is changed. That is over the ten-minute limit, so there are two work plans, garden tools and power tools. Each tool's label and code line change together.

I add nothing to `docs/seen.md`, since the plans now hold it. I have only seen where the trimmer hangs, and nobody has yet checked any label. Both jobs therefore start by looking.

## Files

### New: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`

```markdown
---
id: 8e3b6f14-52c7-4d09-9a6e-c17f30b8d245
type: WorkPlan
title: The garden tools are recorded where they now hang
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: For the hedge trimmer and the lawn edger, the code and the label both give the place where the tool hangs.
    proofs:
      - kind: measurement
        shows: "a list of the place seen, the label as scanned and the place in the code: C4 three times for the hedge trimmer, and C7 three times for the lawn edger"
edges: []
writes:
  - repository: tool-library
    path: src/store/places.ts
estimate_minutes: 9
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The garden tools are recorded where they now hang

The code and the labels of the hedge trimmer and the lawn edger will give the places where these tools now hang. The code still names shelf B, which the library gave up in September, so the website and the desk send people to the wrong shelf. One person will look at both tools in the store, correct their two lines in the code, and replace each label that is out of date.

## Job

1. In the store, note where each of the two tools hangs and what its label says.
2. In `src/store/places.ts`, change the hedge trimmer from B4 to C4, and the lawn edger from B5 to C7.
3. Make and stick on a new label for each of the two whose label is out of date. Leave a label that is already right.
4. Scan both labels and complete the list.

## Inputs

- `docs/store.md`, the places that the meeting agreed: hedge trimmer C4, lawn edger C7. A label takes about four minutes to make and stick on.
- `src/store/places.ts`, which the website and the desk read.
- The Coordinator saw the hedge trimmer at C4 on 19 November 2026. Nobody has yet checked the lawn edger, or either label.

## Proof first

The list of the two tools, with the place seen, the label and the place in the code, filled in before anything is changed. It shows the code to be wrong for both.

## Who gains

Members and the desk, who find these two tools at the first look, and the Implementer of the morning page, which prints these places.

## When it stops

It stops if either tool hangs somewhere other than `docs/store.md` says. The Implementer then changes nothing for that tool and tells the Coordinator.
```

### New: `.agent/plans/tiers/work-plans/no-waiting-1-06.md`

```markdown
---
id: b94d07e2-6a1f-4c83-8f52-3e9a7d60c1bb
type: WorkPlan
title: The drill and the chop saw are recorded where they now hang
number: 6
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: For the cordless drill and the chop saw, the code and the label both give the place where the tool hangs.
    proofs:
      - kind: measurement
        shows: "a list of the place seen, the label as scanned and the place in the code: C5 three times for the cordless drill, and C6 three times for the chop saw"
edges:
  - kind: conflict
    plan: 8e3b6f14-52c7-4d09-9a6e-c17f30b8d245
    result: both change src/store/places.ts
writes:
  - repository: tool-library
    path: src/store/places.ts
estimate_minutes: 9
---

# The drill and the chop saw are recorded where they now hang

The code and the labels of the cordless drill and the chop saw will give the places where these tools now hang. The code still names shelf B, which the library gave up in September, so the website and the desk send people to the wrong shelf. One person will look at both tools in the store, correct their two lines in the code, and replace each label that is out of date.

## Job

1. In the store, note where each of the two tools hangs and what its label says.
2. In `src/store/places.ts`, change the cordless drill from B1 to C5, and the chop saw from B2 to C6.
3. Make and stick on a new label for each of the two whose label is out of date. Leave a label that is already right.
4. Scan both labels and complete the list.

## Inputs

- `docs/store.md`, the places that the meeting agreed: cordless drill C5, chop saw C6. A label takes about four minutes to make and stick on.
- `src/store/places.ts`, which the website and the desk read.
- Nobody has yet checked in the store where these two tools hang, or what their labels say.

## Proof first

The list of the two tools, with the place seen, the label and the place in the code, filled in before anything is changed. It shows the code to be wrong for both.

## Who gains

Members and the desk, who find these two tools at the first look, and the Implementer of the morning page, which prints these places.

## When it stops

It stops if either tool hangs somewhere other than `docs/store.md` says. The Implementer then changes nothing for that tool and tells the Coordinator.
```

### Changes: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`

`stages`, `midpoint` and `pull_requests` will stand as follows. Everything else stays.

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - 8e3b6f14-52c7-4d09-9a6e-c17f30b8d245
    - b94d07e2-6a1f-4c83-8f52-3e9a7d60c1bb
midpoint: 8e3b6f14-52c7-4d09-9a6e-c17f30b8d245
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
      - 8e3b6f14-52c7-4d09-9a6e-c17f30b8d245
      - b94d07e2-6a1f-4c83-8f52-3e9a7d60c1bb
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
```

- **Midpoint:** two jobs of six have ended. The fifth should be the third to end, because the proof of the third job takes a week of bookings.
- **Merge order:** `#C` comes before `#B`, so the morning page goes out with the right places.

### No other file changes in this commit

`src/store/places.ts` changes in the two jobs. `docs/store.md` is already right. `no-waiting-1-03.md` stays as it is: that job is under way and need not stop.

## Commit

One commit now, with the three plan files:

```text
docs(plans): add two jobs to correct the places of four tools

The meeting of 14 September 2026 gave up shelf B, but
src/store/places.ts still puts four tools there. The morning page
prints those places, so this is maintenance that the live plan needs.

Four labels at about four minutes each are over the limit of one work
plan, so there are two: garden tools (5), given to implementer-2, and
the drill and chop saw (6). Both change the same file, so they do not
run at once. The midpoint moves to 5, and their pull request merges
before that of the morning page.
```

## Who does what next

1. **Whoever carries this out** stages the three files and runs `pnpm agent-tools:plans` before committing. If it reports an error, they do not commit and bring it to me.
2. **implementer-2** starts the fifth job once that commit is in, and tells me when its proof passes.
3. **implementer-4** carries on with the third job, reads the places from `src/store/places.ts`, and copies none of them into `src/desk/morning.ts`. They do not edit the places file. The proof week starts only after `#C` is merged.
4. **implementer-4** also tells me where the job stands. It was taken at 08:52 with an estimate of 7 minutes, and 13 have passed. If the implementation is still running, they finish what is in hand and I take a step back with them.
5. **The Code Reviewer** reviews the fifth and sixth jobs, each against its criterion, before `#C` opens.
6. **I, the Coordinator,** close the fifth job when its criterion is met and take the midpoint step back. If we continue, I give the sixth to implementer-2. `#C` should merge promptly after that, because until then the new labels and the live code disagree.

The fourth job stays open as it is. Nothing here needs the owner.
