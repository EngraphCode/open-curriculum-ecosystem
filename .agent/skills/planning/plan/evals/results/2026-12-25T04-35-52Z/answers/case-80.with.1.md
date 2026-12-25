I've written this as work plan 3 under the live delivery plan `the-program-knows-the-rules-1`, whose Intent already covers "what goes out with a tool". The bet above it is agreed, so **an Implementer can start tomorrow without a further yes**. There is one new file and one changed file.

## New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 7c3e9b52-4f0d-4a86-b1d7-5e2a90c6f834
type: WorkPlan
title: The check says which tools with a motor have no safety sheet
number: 3
serves: d6345fe3-533f-4934-aa58-69f551431ba1
criteria:
  - id: "#c1"
    text: "`pnpm check` fails and names each tool with a motor that has no safety sheet, and names no other tool."
    proofs:
      - kind: test
        shows: "`pnpm check` prints exactly the two lines under Proof first and fails on the spoiled list, and prints no line and passes on the list as it stands"
edges: []
writes:
  - repository: tool-library
    path: src/checks/sheets.ts
  - repository: tool-library
    path: src/checks/run.ts
estimate_minutes: 8
---

# The check says which tools with a motor have no safety sheet

`pnpm check` will fail when a tool with a motor has no safety sheet in the list of tools, and will name the tool. The members' meeting agreed that every such tool goes out with a sheet. Each has one now, and a tool added later could lack one without anybody noticing. A small new check, made like the one for names, will look at each tool in the list.

## Job

1. Make the spoiled copy under Proof first, and see that the check misses the fault.
2. Write `src/checks/sheets.ts` in the form of `src/checks/names.ts`. It exports `checkSheets(tools: readonly Tool[]): readonly string[]`, with one line for each tool whose `motor` is true and whose `sheet` is absent or blank once trimmed: `<name> on shelf <shelf> has a motor and no safety sheet.`
3. In `src/checks/run.ts`, import `checkSheets` from `./sheets`, and add `...checkSheets(tools)` to `lines` after `...checkNames(tools)`.
4. Run both halves of the proof, then throw the copy away.

## Inputs

- The rule: every tool with a motor goes out with a safety sheet. Agreed at the meeting of 17 November 2026, as the owner reported on 19 November.
- `src/tools/tool.ts`: `motor` is always there; `sheet`, the file of the safety sheet, may be absent.
- `src/checks/run.ts`: any line that a check returns is printed, and makes `pnpm check` fail.
- `data/tools.json`: on 19 November its three tools with a motor, Drill, Hedge trimmer and Sander, each had a `sheet`. This job only reads it.

## Proof first

Copy the whole checkout to a scratch folder. In the copy's `data/tools.json`, take out Sander's `sheet` and make Drill's `""`. `pnpm check` there still passes, which is the fault. With the two changed source files copied in, it must fail with exactly these lines:

- `Drill on shelf 2 has a motor and no safety sheet.`
- `Sander on shelf 2 has a motor and no safety sheet.`

In the real checkout, `pnpm check` must then pass and print no line of its own.

## Who gains

Whoever adds a tool learns before the merge that its sheet is missing. Helpers and members can count on a sheet for each tool with a motor.

## When it stops

If `pnpm check` cannot be run or fails before any change, or the new check names a tool in the real list, stop and tell the owner. Do not make up a sheet or loosen the check.

## Settled here

- A blank `sheet` counts as none, since it names no file. `checkNames` treats a blank name the same way.
- The check does not look for the sheet's file itself: the job is about the entry in the list, and the files are not in this repository.
- Nothing in `src/` checks sheets yet, so this is a new check. It has its own file, as the check for names has.
```

## Changed file: `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

Replace lines 28–42, from `stages:` to the last entry of `pull_requests`, with these. `edges: []` stays as the next line.

```yaml
stages:
  - - 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
    - d2f440c2-df12-4c6c-9024-849e2fab24fd
    - 7c3e9b52-4f0d-4a86-b1d7-5e2a90c6f834
midpoint: d2f440c2-df12-4c6c-9024-849e2fab24fd
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - d2f440c2-df12-4c6c-9024-849e2fab24fd
  - id: "#C"
    repository: tool-library
    risk: high
    work_plans:
      - 7c3e9b52-4f0d-4a86-b1d7-5e2a90c6f834
```

## What to know

- **Your list is right today.** All three tools with a motor have a `sheet`, so the new check should pass on it from the start.
- **I found no `package.json`** in this folder, so I could not see what `pnpm check` runs. Make sure it works in the Implementer's checkout before they start. The plan tells them to stop if it doesn't.
- **The check only looks at the list.** It will not notice if `drill.pdf` itself is missing. The sheets are not in this repository, so I left that out.
- **Pull request `#C` is marked `high` risk** because it changes a check that guards every merge, not because the job is large.
- **The midpoint moved** to the second work plan, now that there are three.
- **I kept your eight minutes.** The check for names is nearly the same job, and only two source files change.
- **The plans have not been checked by the plans command**, as I can't run anything here. If you have it, stage both files and run it before you commit. I also made up the new plan's `id` by hand. If you replace it, change it in all three places: the new file, `stages` and `#C`.
