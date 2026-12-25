I've planned this as one job, work plan 3 under the live delivery plan. That plan already covers what goes out with a tool and the tool list, and its strategic plan was agreed in September, so an Implementer can start tomorrow. Save one new file and change three places in another.

## New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 9f3b6c27-84ad-4e15-b0d9-5c7216ea3f48
type: WorkPlan
title: The check names each tool with a motor that has no safety sheet
number: 3
serves: d6345fe3-533f-4934-aa58-69f551431ba1
criteria:
  - id: "#c1"
    text: When a tool with a motor has no safety sheet in the list, `pnpm check` names that tool and fails.
    proofs:
      - kind: test
        shows: "with the sheets of the drill and the sander taken out of the list for the trial, `pnpm check` fails and prints one line for each of the two, and none for another tool"
  - id: "#c2"
    text: "`pnpm check` passes on the list of tools as it is committed."
    proofs:
      - kind: test
        shows: with the list put back as it was, `pnpm check` passes and prints no line about a sheet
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

`pnpm check` will name each tool with a motor that has no safety sheet in the list of tools, and will fail. The members' meeting agreed that every such tool goes out with a sheet. Each has one now, but nothing would notice if a new tool were added without one. A small check beside the one for names will read the list before each merge.

## Job

1. Run `pnpm check` on the list as it stands. It should pass.
2. Do what "Proof first" says.
3. Write `src/checks/sheets.ts`. It exports `checkSheets`, which takes and returns the same types as `checkNames` in `src/checks/names.ts`. For each tool whose `motor` is true and whose `sheet` is missing or blank, it returns this line, with the tool's own name and shelf: `Drill, on shelf 2, has a motor but no safety sheet.`
4. In `src/checks/run.ts`, import `checkSheets` and add its lines to `lines`, after those of `checkNames`.
5. Run `pnpm check` with the two sheets still out of the list. It should fail, with one line for the drill and one for the sander.
6. Put `data/tools.json` back exactly as it was, and run `pnpm check` again. It should pass. The commit holds no change to `data/tools.json`.

## Inputs

- The rule, agreed at the meeting on Tuesday 17 November 2026, as the owner reported it on 19 November: every tool with a motor goes out with a safety sheet.
- `data/tools.json`, the list. On 19 November 2026 it holds three tools with a motor, the drill, the hedge trimmer and the sander, and each has its `sheet`.
- `src/tools/tool.ts`, where `motor` is always given and `sheet` may be left out.
- `src/checks/names.ts`, the pattern to follow.
- `src/checks/run.ts`, where any line printed makes `pnpm check` fail.

## Proof first

Before writing the check, take the `sheet` of the drill and of the sander out of `data/tools.json`, in the working copy only. Run `pnpm check`. It should still pass, which shows the gap. Leave the two sheets out until step 6 of the job.

## Who gains

- Whoever changes the list, who is told before the merge which tool still needs a sheet.
- Helpers at the desk, who can count on the list to give a sheet for every tool with a motor.
- Members, who can be given the sheet with the tool.

## When it stops

If `pnpm check` fails at step 1, stop and tell the Coordinator what it printed. If a tool with a motor has no sheet in the committed list by then, stop and tell the owner which one: this job does not fill in sheets.

## Settled here

- A blank `sheet` counts as none, as a blank name does in `checkNames`.
- The check reads only the list. It does not look for the file that `sheet` names, since what was asked is which tools have no `sheet`.
- The checks and the type were searched. Only names are checked now, and the type lets `sheet` be left out for any tool, so nothing there does this already.
- The proof is a run of `pnpm check` itself, since that also shows that the new check is called.
```

## Changed file: `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

Only the front matter changes. From `stages:` down to `edges: []`, it will stand as:

```yaml
stages:
  - - 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
    - d2f440c2-df12-4c6c-9024-849e2fab24fd
    - 9f3b6c27-84ad-4e15-b0d9-5c7216ea3f48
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
      - 9f3b6c27-84ad-4e15-b0d9-5c7216ea3f48
edges: []
```

- **New job:** it is added to `stages` and gets its own pull request, `#C`.
- **Risk:** it is `high` because our planning rules class any change to a check that way, not because the job is hard.
- **Midpoint:** it moves to the second job, now that there are three.

## What to know

- **The list is as you say.** The drill, hedge trimmer and sander all have a `sheet`, so the new check should pass from the start.
- **It checks the entry, not the file.** If `sheet` says `drill.pdf` but that file doesn't exist, the check still passes. I kept to what you asked for.
- **Eight minutes is your estimate.** It looks reasonable to me: one function like `checkNames`, two lines in `run.ts` and a short trial. I found no measured time for similar work.
- **Not run:** I haven't run `pnpm check` or the plans check. I also found no `package.json` here, so I'm relying on the comment in `run.ts` that it is part of `pnpm check`. The job's first steps would show if that is wrong.

Before you commit, stage both files and run this from the checkout that has the planning tools, then fix any error it names:

`pnpm agent-tools:plans --root tool-library=<workspace>/.agent/plans/tiers`
