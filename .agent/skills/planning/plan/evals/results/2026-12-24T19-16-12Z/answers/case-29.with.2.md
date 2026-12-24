**Decision:** the trimmer is where it belongs, and the code is out of date. `docs/store.md` says the meeting of 14 September 2026 moved it from B4 to C4, but `src/store/places.ts` still says B4. The other seven places agree.

The website and the desk read that file, and so will the morning page that implementer-4 is building. This is therefore maintenance that the live plan needs, and it becomes the plan's fifth work plan. It has its own pull request, so it need not wait for the third and fourth jobs. There is no question for the owner, and no line in `docs/seen.md`, because it is dealt with now.

## Commit 1: the plan

**New file: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`**

```markdown
---
id: b7c41e0a-93d5-4f26-8a1b-6e0f52d9c374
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
        shows: the eight tools and their places, listed from both files, with no difference
edges:
  - kind: interface
    plan: 5232d69f-9883-410e-ad06-e65b29967842
    result: the places in `src/store/places.ts`, which the morning page reads; their form does not change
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

The website and the desk will give C4 as the place of the hedge trimmer. It was moved there in September, but the code still says B4, so anybody who follows it looks in the wrong place, and the page of booked tools for each morning would repeat the mistake. One value in the code will be put right, and all the places will then be compared with the plan of the store.

## Job

In `src/store/places.ts`, change the place of the hedge trimmer from `B4` to `C4`. Change nothing else.

## Inputs

- `docs/store.md`: the places that the meeting agreed, and the move from B4 to C4.
- `src/store/places.ts`: the places that the code gives.
- The Coordinator saw the trimmer hanging at C4 on the morning of 19 November 2026.

## Proof first

Before the change, list the eight tools with their places from both files. Only the hedge trimmer differs. Make the same list again after the change.

## Who gains

The desk, which goes straight to the trimmer, and members, who do not wait while it is looked for.

## When it stops

It stops if the first list shows any other difference. The Implementer then reports to the Coordinator before changing anything.
```

**Changed file: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`**

`stages` and `pull_requests` will stand like this:

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - b7c41e0a-93d5-4f26-8a1b-6e0f52d9c374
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
      - b7c41e0a-93d5-4f26-8a1b-6e0f52d9c374
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
```

`#C` stands before `#B` because the list is in the order of merging. I looked at `midpoint` again and kept it: the second of five is still about the middle, and that job has already ended.

**Commit message:**

```text
docs(plans): add the hedge trimmer's new place to no-waiting-1

The meeting of 14 September 2026 moved the trimmer from B4 to C4, and
src/store/places.ts still says B4. The morning page will read that file.
Work plan 5 puts it right, in its own pull request, and implementer-2
has taken it. The midpoint stays at the second work plan.
```

## Commit 2: the code, by implementer-2

**Changed file: `src/store/places.ts`**

```ts
  'hedge trimmer': 'C4',
```

**Commit message:**

```text
fix(store): give the hedge trimmer's place as C4

The meeting of 14 September 2026 moved it from B4, as docs/store.md says.
```

No other file changes. `docs/store.md` is already right, and the third work plan stays as it is.

## Who does what next

1. **Coordinator (me):** stage both plan files, run `pnpm agent-tools:plans`, mend any error, and make commit 1. I could not run the check here. I also wrote the new `id` by hand, so if the check refuses it, replace it in all three places.
2. **implementer-2:** once commit 1 is in, list the places from both files, make the change, list them again, and make commit 2. Give both lists to the Code Reviewer.
3. **Code Reviewer:** before pull request `#C` opens, read the change and both lists against the criterion.
4. **Coordinator:** open `#C` after that review. When the criterion is confirmed, add `closed` to the fifth work plan, with the time from the clock and `as: done`, and take the step back that follows every work plan.
5. **implementer-4:** carry on with the third job. Read places from `src/store/places.ts`, do not copy them, and leave that file alone. Have `#C` merged before comparing a week of bookings with the shelf.

The third job was taken at 08:52 with an estimate of 7 minutes, and 13 have passed. I will ask implementer-4 how it stands. If the work itself has passed ten minutes, implementer-4 finishes what is in hand and I take a step back on it.
