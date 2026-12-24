I'm making this maintenance inside the live plan, as two new work plans. implementer-2 starts the first one now.

- **The fault is wider than the trimmer.** `docs/store.md` says shelf B was given up on 14 September and everything on it moved to shelf C. `src/store/places.ts` still has four tools on B: the drill, the chop saw, the trimmer and the edger.
- **It belongs in this plan.** The third work plan prints each tool's place from that file, so it would send the desk to an empty shelf.
- **It is two jobs.** The desk scans the place from the label, so the labels must match too. Four labels at four minutes each is 16 minutes, over the ten-minute limit. I split the work into garden tools and workshop tools.
- **Not known yet:** I only saw the trimmer. Nobody has checked where the other three hang, or what any of the four labels says, so each job starts by looking.

`docs/seen.md` gets no line, because the work is now placed. `docs/store.md` is already right.

## Commit 1, now: the plans

### New: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`

```markdown
---
id: 8b3e61d4-27fa-4c09-9e52-d1764af0b38c
type: WorkPlan
title: The garden tools are listed and labelled where they hang
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B, and what hung there was moved to shelf C.
criteria:
  - id: "#c1"
    text: The hedge trimmer and the lawn edger each have one place, the same in the code, on the label and in the store.
    proofs:
      - kind: measurement
        shows: for each of the two, the place in `src/store/places.ts`, the place its label scans as and the place where it hangs, all equal to C4 for the trimmer and C7 for the edger
edges: []
writes:
  - repository: tool-library
    path: src/store/places.ts
  - repository: tool-library
    search: the labels on the hedge trimmer and the lawn edger, in the store
estimate_minutes: 9
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The garden tools are listed and labelled where they hang

The hedge trimmer and the lawn edger will be listed, and labelled, at the places on shelf C where they now belong. The website and the desk still look for them on shelf B, which was given up in September, so a booked tool would be looked for on an empty shelf. One person will look at both tools in the store, correct their two lines in the code, and replace each label that is out of date.

## Job

1. Look where each of the two tools hangs, and what its label says.
2. In `src/store/places.ts`, set the hedge trimmer to C4 and the lawn edger to C7. Change no other line.
3. Make and stick on a new label for each of the two whose label says another place.
4. Scan both labels, and fill in the list from "Proof first".

## Inputs

- `docs/store.md`: the agreed places, C4 and C7, and the four minutes that a label takes.
- `src/store/places.ts`: the places B4 and B5, now out of date.
- The Coordinator saw the hedge trimmer at C4 on 19 November 2026. Nobody has yet checked the lawn edger, or either label.

## Proof first

A list of the two tools with the agreed place of each, and beside it the place in the code, on the label and in the store as they are before the change. The code column must differ from the agreed place.

## Who gains

The desk, which finds both tools at the first look, and members, who do not wait meanwhile.

## When it stops

It stops if a tool hangs at another place than `docs/store.md` gives. The Coordinator then asks the desk which is right.
```

### New: `.agent/plans/tiers/work-plans/no-waiting-1-06.md`

```markdown
---
id: c57a092e-6d1b-4f83-a6c4-30e98b5d2f71
type: WorkPlan
title: The workshop tools are listed and labelled where they hang
number: 6
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B, and what hung there was moved to shelf C.
criteria:
  - id: "#c1"
    text: The cordless drill and the chop saw each have one place, the same in the code, on the label and in the store.
    proofs:
      - kind: measurement
        shows: for each of the two, the place in `src/store/places.ts`, the place its label scans as and the place where it hangs, all equal to C5 for the drill and C6 for the chop saw
edges:
  - kind: conflict
    plan: 8b3e61d4-27fa-4c09-9e52-d1764af0b38c
    result: both change `src/store/places.ts`
writes:
  - repository: tool-library
    path: src/store/places.ts
  - repository: tool-library
    search: the labels on the cordless drill and the chop saw, in the store
estimate_minutes: 9
---

# The workshop tools are listed and labelled where they hang

The cordless drill and the chop saw will be listed, and labelled, at the places on shelf C where they now belong. The website and the desk still look for them on shelf B, which was given up in September, so a booked tool would be looked for on an empty shelf. One person will look at both tools in the store, correct their two lines in the code, and replace each label that is out of date.

## Job

1. Look where each of the two tools hangs, and what its label says.
2. In `src/store/places.ts`, set the cordless drill to C5 and the chop saw to C6. Change no other line.
3. Make and stick on a new label for each of the two whose label says another place.
4. Scan both labels, and fill in the list from "Proof first".

## Inputs

- `docs/store.md`: the agreed places, C5 and C6, and the four minutes that a label takes.
- `src/store/places.ts`: the places B1 and B2, now out of date.
- Nobody has yet checked where the two tools hang, or what their labels say.

## Proof first

A list of the two tools with the agreed place of each, and beside it the place in the code, on the label and in the store as they are before the change. The code column must differ from the agreed place.

## Who gains

The desk, which finds both tools at the first look, and members, who do not wait meanwhile.

## When it stops

It stops if a tool hangs at another place than `docs/store.md` gives. The Coordinator then asks the desk which is right.
```

### Changed: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`

These lines replace `stages`, `midpoint` and `pull_requests`. The rest stays. The midpoint moves to the garden tools, which should be the third of six to end. `#C` comes before `#B`, so the places are right before the morning page is merged.

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - 8b3e61d4-27fa-4c09-9e52-d1764af0b38c
    - c57a092e-6d1b-4f83-a6c4-30e98b5d2f71
midpoint: 8b3e61d4-27fa-4c09-9e52-d1764af0b38c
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
      - 8b3e61d4-27fa-4c09-9e52-d1764af0b38c
      - c57a092e-6d1b-4f83-a6c4-30e98b5d2f71
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
```

**Message:**

```text
plan(no-waiting-1): add two work plans for the tools moved off shelf B

Shelf B was given up on 14 September 2026, but src/store/places.ts still
lists four tools there. The morning page of work plan 3 reads that file.
Four labels at four minutes each are over ten minutes, so the work is two
plans. implementer-2 takes the garden tools. The midpoint moves to that
plan, and #C is merged before #B.
```

## Commit 2, by implementer-2, once the garden tools are proven

`src/store/places.ts`:

```ts
  'hedge trimmer': 'C4',
  'lawn edger': 'C7',
```

**Message:**

```text
fix(store): list the hedge trimmer and lawn edger on shelf C

Shelf B was given up on 14 September 2026 (docs/store.md). For both tools
the code, the scanned label and the place in the store now agree.
```

## Commit 3, by the Coordinator, once the Code Reviewer has passed commit 2

Read both times from the clock when you write them.

- **`no-waiting-1-05.md`**, after `taken_at`:

```yaml
closed:
  at: <time it ended>
  as: done
```

- **`no-waiting-1-06.md`**, after `estimate_minutes`:

```yaml
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: <time it is given>
```

**Message:**

```text
plan(no-waiting-1): end the garden tools, give out the workshop tools

The Code Reviewer checked the criterion against the filled-in list.
```

## Commit 4, by implementer-2, once the workshop tools are proven

`src/store/places.ts`:

```ts
  'cordless drill': 'C5',
  'chop saw': 'C6',
```

**Message:**

```text
fix(store): list the cordless drill and chop saw on shelf C

Shelf B was given up on 14 September 2026 (docs/store.md). For both tools
the code, the scanned label and the place in the store now agree.
```

## Commit 5, by the Coordinator, once the Code Reviewer has passed commit 4

`no-waiting-1-06.md` gets the same three `closed` lines, with its own time.

**Message:**

```text
plan(no-waiting-1): end the workshop tools

The Code Reviewer checked the criterion against the filled-in list.
```

## Who does what next

1. **Coordinator:**
   - Before commits 1, 3 and 5, stage everything under `.agent/plans/tiers/` and run `pnpm agent-tools:plans`. Mend any error before committing. I have not been able to run it.
   - Before implementer-2 starts, check whether the fourth work plan also writes `src/store/places.ts`; I can't see its file here. If it does, add a conflict edge to each new plan and don't run them together.
2. **implementer-2:** start the garden tools after commit 1, and the workshop tools after commit 3. If a tool hangs somewhere other than `docs/store.md` says, stop and tell the Coordinator.
3. **implementer-4:** carry on with the third work plan. Read places from `src/store/places.ts`, copy none of them, and leave that file alone. Start the week's measurement only after `#C` is merged.
4. **Code Reviewer:** review each new work plan's change and its filled-in list before `#C` opens.
5. **Coordinator:** make the midpoint step back when the garden tools end. After commit 5, open `#C` and merge it before `#B`.
