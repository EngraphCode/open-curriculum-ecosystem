The hedge trimmer isn't the only one. `docs/store.md` says the meeting of 14 September 2026 gave up shelf B and moved everything on it to shelf C. `src/store/places.ts` still has four tools on B:

| Tool | In `places.ts` | Agreed place |
| --- | --- | --- |
| cordless drill | B1 | C5 |
| chop saw | B2 | C6 |
| hedge trimmer | B4 | C4 |
| lawn edger | B5 | C7 |

**Decision:** this becomes maintenance inside this delivery plan. The third job prints places from that file, so its page would send the desk to a shelf that has been given up.

The labels hold the place too. Four labels at about four minutes each is 16 minutes by hand, over the ten-minute limit for one work plan. I therefore split the work into two plans of two tools each, which brings the delivery plan to six of its twelve.

I add no line to `docs/seen.md`, because the work is taken up now. `src/store/places.ts` changes only when the two jobs are done.

## Files

### New: `.agent/plans/tiers/work-plans/no-waiting-1-05.md`

```markdown
---
id: 7c1e4b92-3d5a-4f86-9b27-e08d61a4c35f
type: WorkPlan
title: The hedge trimmer and the lawn edger are listed and labelled where they hang
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: The website and the desk read C4 for the hedge trimmer and C7 for the lawn edger.
    proofs:
      - kind: measurement
        shows: the two places in src/store/places.ts, the same as in the table of docs/store.md
  - id: "#c2"
    text: The label on each of the two tools holds the place where the tool hangs.
    proofs:
      - kind: measurement
        shows: both labels scanned at the desk, giving C4 and C7
edges:
  - kind: interface
    plan: 5232d69f-9883-410e-ad06-e65b29967842
    result: the `places` list in src/store/places.ts, whose form and names of tools stay as they are
writes:
  - repository: tool-library
    path: src/store/places.ts
estimate_minutes: 9
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The hedge trimmer and the lawn edger are listed and labelled where they hang

The hedge trimmer and the lawn edger will be listed and labelled at their places on shelf C. Shelf B was given up in September, but the list that the website and the desk read still names it, so people are sent to the wrong shelf. The two places in the list will be corrected, and each tool will get a new label where the old one is wrong.

## Job

1. Look at both tools in the store. Go on only if the hedge trimmer hangs at C4 and the lawn edger at C7.
2. In `src/store/places.ts`, change `'hedge trimmer': 'B4'` to `'C4'` and `'lawn edger': 'B5'` to `'C7'`.
3. Make and stick on a new label for each tool whose label holds another place.

## Inputs

The places in `docs/store.md`, which the meeting of 14 September 2026 agreed, and the list in `src/store/places.ts`. By `docs/store.md` a label takes about four minutes by hand: eight for two, and one for the list.

## Proof first

Before any change, write down for both tools the place in the list, the place on the label and the place where the tool hangs.

## Who gains

The desk, which finds both tools and hangs them back in the right place, and members, who do not wait meanwhile.

## When it stops

It stops if either tool hangs elsewhere than `docs/store.md` says. The Coordinator then asks the desk which place is right.
```

### New: `.agent/plans/tiers/work-plans/no-waiting-1-06.md`

```markdown
---
id: b52f8d06-91c4-4e7b-a3d8-4f17c92e60ab
type: WorkPlan
title: The cordless drill and the chop saw are listed and labelled where they hang
number: 6
serves: 214fa82d-a8c7-49d5-a026-52095248d139
kind: maintenance
upkeep:
  changed_outside: The meeting of 14 September 2026 gave up shelf B and moved all that hung there to shelf C.
criteria:
  - id: "#c1"
    text: The website and the desk read C5 for the cordless drill and C6 for the chop saw.
    proofs:
      - kind: measurement
        shows: the two places in src/store/places.ts, the same as in the table of docs/store.md
  - id: "#c2"
    text: The label on each of the two tools holds the place where the tool hangs.
    proofs:
      - kind: measurement
        shows: both labels scanned at the desk, giving C5 and C6
edges:
  - kind: conflict
    plan: 7c1e4b92-3d5a-4f86-9b27-e08d61a4c35f
    result: both change src/store/places.ts
  - kind: interface
    plan: 5232d69f-9883-410e-ad06-e65b29967842
    result: the `places` list in src/store/places.ts, whose form and names of tools stay as they are
writes:
  - repository: tool-library
    path: src/store/places.ts
estimate_minutes: 9
---

# The cordless drill and the chop saw are listed and labelled where they hang

The cordless drill and the chop saw will be listed and labelled at their places on shelf C. Shelf B was given up in September, but the list that the website and the desk read still names it, so people are sent to the wrong shelf. The two places in the list will be corrected, and each tool will get a new label where the old one is wrong.

## Job

1. Look at both tools in the store. Go on only if the cordless drill hangs at C5 and the chop saw at C6.
2. In `src/store/places.ts`, change `'cordless drill': 'B1'` to `'C5'` and `'chop saw': 'B2'` to `'C6'`.
3. Make and stick on a new label for each tool whose label holds another place.

## Inputs

The places in `docs/store.md`, which the meeting of 14 September 2026 agreed, and the list in `src/store/places.ts`. By `docs/store.md` a label takes about four minutes by hand: eight for two, and one for the list.

## Proof first

Before any change, write down for both tools the place in the list, the place on the label and the place where the tool hangs.

## Who gains

The desk, which finds both tools and hangs them back in the right place, and members, who do not wait meanwhile.

## When it stops

It stops if either tool hangs elsewhere than `docs/store.md` says. The Coordinator then asks the desk which place is right.
```

### Changed: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`

Lines 28 to 46 will stand as below; everything else stays. The midpoint moves to the fifth work plan, which should be the third of six to end. The new pull request, `#C`, merges before `#B`, so the morning page never goes out with the old places.

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
    - 7c1e4b92-3d5a-4f86-9b27-e08d61a4c35f
    - b52f8d06-91c4-4e7b-a3d8-4f17c92e60ab
midpoint: 7c1e4b92-3d5a-4f86-9b27-e08d61a4c35f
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
      - 7c1e4b92-3d5a-4f86-9b27-e08d61a4c35f
      - b52f8d06-91c4-4e7b-a3d8-4f17c92e60ab
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
```

## Commit

I want one commit now, holding these three files. First stage everything under `.agent/plans/tiers/` and run `pnpm agent-tools:plans`; I couldn't run it. If it reports an error, don't commit, and bring the error to me.

```text
Plan the move of four tools from shelf B to shelf C

The hedge trimmer was seen at C4, while src/store/places.ts says B4.
The meeting of 14 September 2026 gave up shelf B, and the list still
has four tools there. The morning page prints places from that list,
so the plan needs it to be right.

Two work plans correct the list and the labels, two tools each: four
labels by hand take about 16 minutes, over the limit for one.
implementer-2 has the first. The midpoint moves to it.
```

## Who does what next

1. **implementer-2** starts work plan 5 once the commit is in. It comes before any new feature work.
2. **implementer-4** keeps the third job and gets this message now:
   > Four places in `src/store/places.ts` are out of date, and implementer-2 is correcting them. Don't edit that file. Have `morning.ts` read the places from it and hold no copy. Don't start the week of proof until work plans 5 and 6 have both ended. You have had the job for 13 minutes against an estimate of 7: finish what is in hand, then tell me where it stands.
3. **I** step back with implementer-4 on that overrun, and again at the midpoint when work plan 5 ends. If the work goes on, implementer-2 then takes work plan 6. The two can't run together, because both change `places.ts`.
4. **The Code Reviewer** reviews both work plans before `#C` opens. `#C` merges before `#B`.
5. **The fourth job** is unchanged.
