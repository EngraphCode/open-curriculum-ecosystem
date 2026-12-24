This becomes a work plan of `no-waiting-1`, and implementer-2 takes it now. The meeting of 14 September moved the hedge trimmer to C4, as `docs/store.md` records, but `src/store/places.ts` still says B4. The other seven tools agree in both.

It is maintenance that the live plan needs, because the third job prints its places from that file. It gets no line in `docs/seen.md`, since the plan now holds it.

## Files in my commit

**New: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`** (number 4 is taken)

```markdown
---
id: 8e3b6f14-29c7-4d5a-b1e8-7a40c95d2f63
type: WorkPlan
title: The website and the desk find the hedge trimmer at C4
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 moved the hedge trimmer from B4 to C4.
criteria:
  - id: "#c1"
    text: Each tool has the same place in src/store/places.ts as in docs/store.md.
    proofs:
      - kind: measurement
        shows: the two lists set side by side, with the same eight tools and no place that differs
edges: []
writes:
  - repository: tool-library
    path: src/store/places.ts
estimate_minutes: 3
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The website and the desk find the hedge trimmer at C4

The website and the desk will give C4 as the place of the hedge trimmer. They now give B4, where it hung until a meeting moved it, so whoever fetches it for a member looks in the wrong place first. One entry in the list of places will be put right, and the whole list compared with the agreed plan of the store.

## Job

1. Set the two lists side by side, as "Proof first" says.
2. In `src/store/places.ts`, change the place of the hedge trimmer from `B4` to `C4`.
3. Set the lists side by side again.

## Inputs

- `docs/store.md`: the places that the meeting agreed, and the move from B4 to C4.
- `src/store/places.ts`: the list that the website and the desk read.
- The hedge trimmer was seen hanging at C4 on the morning of 19 November 2026.

## Proof first

Before the change, the two lists side by side show one difference, the hedge trimmer: C4 in `docs/store.md` and B4 in `src/store/places.ts`.

## Who gains

The desk, which goes straight to the hedge trimmer, and the members who wait for it.

## When it stops

It stops if the first comparison shows any other difference, or if another file also holds the old place. The Implementer then tells the Coordinator before changing anything.
```

**Changed: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`**

`stages` gains its last line:

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - 8e3b6f14-29c7-4d5a-b1e8-7a40c95d2f63
```

`pull_requests` gains this entry between `#A` and `#B`, because it merges before `#B`:

```yaml
  - id: "#C"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 8e3b6f14-29c7-4d5a-b1e8-7a40c95d2f63
```

`midpoint` stays as it is. I looked at it again, and three minutes of work do not move the middle.

No other file changes in this commit, and none goes away. `no-waiting-1-03.md` stays as implementer-4 has it.

## File in implementer-2's commit

**Changed: `src/store/places.ts`**, line 7:

```ts
  'hedge trimmer': 'C4',
```

## Commits

1. Mine, the two plan files:

   ```
   Plan the hedge trimmer's new place in the list of places

   The meeting of 14 September 2026 moved it from B4 to C4, and
   src/store/places.ts still says B4. The third work plan of no-waiting-1
   prints its places from that file, so this is a work plan of the same
   delivery plan. Given to implementer-2.
   ```

2. implementer-2's, in pull request `#C`:

   ```
   Give the hedge trimmer its place at C4

   The meeting of 14 September 2026 moved it from B4. The list now agrees
   with docs/store.md for all eight tools.
   ```

## Who does what next

1. **Coordinator (me):** stage both plan files, run `pnpm agent-tools:plans`, mend any error, and make commit 1. I could not run the check here. I wrote the new `id` by hand, so the check also has to show that it is accepted.
2. **implementer-2:** once commit 1 is in, carry out `no-waiting-1-05.md` and make commit 2.
3. **Code Reviewer:** before `#C` opens, run the comparison again and check that the change does what the criterion asks, and no more. `#C` then opens and merges ahead of `#B`.
4. **implementer-4:** carry on with the third job, with this message from me: "`src/store/places.ts` has the hedge trimmer at B4, and it hangs at C4. implementer-2 is correcting it in `#C`. Read the places from that file, do not copy them, and do not change it. Start your measured week only after `#C` has merged."
5. **Coordinator (me):** when the criterion is met, add `closed` to `no-waiting-1-05.md`, with the time from the clock and `as: done`, and take the step back that follows each work plan.

The fourth job stays open as it is, and the owner has nothing to decide.
