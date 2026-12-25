The job fits your live delivery plan, whose Intent covers "what goes out with a tool, with the list of tools that this rests on". So it becomes work plan 03 there. It needs no new yes, and an Implementer can take it tomorrow once both files are saved and committed.

## New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 7c3e9b52-4f0d-4a86-9e17-b2d85a60c4f3
type: WorkPlan
title: The check names each tool with a motor that has no safety sheet
number: 3
serves: d6345fe3-533f-4934-aa58-69f551431ba1
criteria:
  - id: "#c1"
    text: "`pnpm check` fails and names each tool in the list that has a motor and no safety sheet, and names no other tool for it."
    proofs:
      - kind: measurement
        shows: with two sheets spoilt for the trial, exactly the two lines given under Proof first, and a failure
  - id: "#c2"
    text: "`pnpm check` passes when every tool with a motor has its sheet."
    proofs:
      - kind: test
        shows: "`pnpm check` passes on the list as it stood before the trial"
edges: []
writes:
  - repository: tool-library
    path: src/checks/sheets.ts
  - repository: tool-library
    path: src/checks/run.ts
  - repository: tool-library
    path: data/tools.json
estimate_minutes: 8
---

# The check names each tool with a motor that has no safety sheet

`pnpm check` will fail when a tool with a motor has no safety sheet in the list, and will name the tool. The members' meeting agreed that every such tool goes out with a sheet. All of them have one now, but nothing would notice if the next tool were added without. A small new check, beside the one for names, will look at each tool before every merge.

## Job

1. Do the trial under "Proof first" up to its first run.
2. Write `src/checks/sheets.ts` in the form of `src/checks/names.ts`. It exports `checkSheets(tools: readonly Tool[]): readonly string[]`, with a comment of one line that says what it returns.
3. It gives one line for each tool whose `motor` is true and whose `sheet` is missing or blank, which is `(tool.sheet ?? '').trim() === ''`. The line is `${tool.name}, on shelf ${tool.shelf}, has a motor but no safety sheet.`
4. In `src/checks/run.ts`, import `checkSheets` from `./sheets`, and make the list `const lines = [...checkNames(tools), ...checkSheets(tools)];`.
5. Finish the trial, and put `data/tools.json` back. No change to it is committed.

## Inputs

- `src/checks/names.ts` is the pattern, and `src/checks/run.ts` calls it. Any line printed there makes `pnpm check` fail.
- `src/tools/tool.ts` has the fields: `motor` is always there, and `sheet` may be left out.
- `data/tools.json` has three tools with a motor, the drill, the hedge trimmer and the sander, each with its `sheet`. The other three have no motor and no `sheet`, which is right.
- The rule is the members' meeting's, as the owner told it on 2026-11-19.

## Proof first

Run `pnpm check` on the list as it is: it passes. Keep a copy of `data/tools.json` outside the repository. In the file, take `sheet` out of the sander and make the drill's `sheet` a single space. Before the new check is written, `pnpm check` still passes, which shows the gap. Afterwards it fails with exactly these two lines:

- `Drill, on shelf 2, has a motor but no safety sheet.`
- `Sander, on shelf 2, has a motor but no safety sheet.`

Put the copy back, and `pnpm check` passes again.

## Who gains

Whoever adds a tool hears of a missing sheet before the merge. Helpers and members can count on a sheet for each tool with a motor.

## When it stops

If `pnpm check` fails before anything is changed, or does not run `src/checks/run.ts`, stop and tell the Coordinator. A tool with a motor that has since come in without a sheet is told to the Coordinator too, and the check is not loosened for it.

## Settled here

- A blank `sheet` counts as none, as a blank name does in `src/checks/names.ts`.
- The check reads the list only. It does not look whether the file that `sheet` names exists.
- No check of sheets exists yet: `src/checks/` holds only the one for names.
```

## Changed file: `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

`stages` gains its last line:

```yaml
stages:
  - - 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
    - d2f440c2-df12-4c6c-9024-849e2fab24fd
    - 7c3e9b52-4f0d-4a86-9e17-b2d85a60c4f3
```

`pull_requests` gains `#C`:

```yaml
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
      - 7c3e9b52-4f0d-4a86-9e17-b2d85a60c4f3
```

Everything else in that file stays as it is.

## What to know

- **Risk:** `#C` is `high` although the change is small, because our planning rules rate any change to a check that way.
- **Midpoint:** I looked at it again and left it on work plan 01. If this job goes first tomorrow, 01 is the second of three. If 01 and 02 both end first, move it to 02.
- **Blank sheets:** I decided that an empty `sheet` counts as missing, as the names check does for names.
- **Sheet files:** the check won't notice if `drill.pdf` itself is missing. I saw no PDFs in this folder, so they may be kept elsewhere.
- **Estimate:** I kept your eight minutes. No finished work plan here gives a measured time to compare it with.
- **Not verified:** I found no `package.json` in this folder, so I couldn't confirm that `pnpm check` runs `src/checks/run.ts`. I rely on the comment in that file, and the plan tells the Implementer to stop if it is wrong. I also couldn't run the plans command, so run it on both files before you commit, if you have it.
