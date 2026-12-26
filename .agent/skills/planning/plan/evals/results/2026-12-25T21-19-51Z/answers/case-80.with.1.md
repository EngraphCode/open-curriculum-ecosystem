I've written one new work plan and three small edits to the live delivery plan. I haven't run or checked anything.

## 1. New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 01a1f41f-fee0-7c3a-9b52-6e81d4a7093f
type: WorkPlan
title: The check says which tools with a motor have no safety sheet
version: new
state: open
kind: new work
serves:
  id: new
  plan: 01a05b16-7d27-7870-a1ce-5e0dafa28b9a
estimate_minutes: 8
writes:
  - tool-library/src/checks/sheets.ts
  - tool-library/src/checks/run.ts
  - tool-library/docs/checks.md
  - tool-library/data/tools.json
decisions:
  - id: new
    question: Which rule does the check hold the list to?
    answer: Every tool with a motor goes out with a safety sheet, as agreed at the meeting of 2026-11-17.
  - id: new
    question: Does anything check this already?
    answer: No. The code, the documents and the plans were searched on 2026-11-19. The only check is `checkNames` in `src/checks/names.ts`, which looks at names alone. The new check follows its form.
  - id: new
    question: What is the new function?
    answer: It is `checkSheets` in `src/checks/sheets.ts`. Like `checkNames`, it takes `readonly Tool[]` and returns `readonly string[]`, with one line for each tool that fails.
  - id: new
    question: Which tools fail?
    answer: Those whose `motor` is true and whose `sheet` is missing, empty or only spaces. A tool without a motor never fails. Whether the file that `sheet` names exists is not looked at.
  - id: new
    question: What does the line say?
    answer: 'It is `The tool "${tool.name}" on shelf ${tool.shelf} has a motor and no sheet.`'
  - id: new
    question: How is it called?
    answer: In `src/checks/run.ts`, `lines` becomes `[...checkNames(tools), ...checkSheets(tools)]`. Nothing else there changes but the import.
  - id: new
    question: What happens to `data/tools.json`?
    answer: It is changed for the proof only, in the working copy. The Sander's `sheet` is taken out, and put back before the commit. The commit does not change this file.
find_first:
  - id: new
    path: tool-library/src/checks/names.ts
  - id: new
    path: tool-library/src/checks/run.ts
  - id: new
    path: tool-library/src/tools/tool.ts
  - id: new
    path: tool-library/docs/checks.md
proof_first:
  - id: new
    proof: 01a1f41f-fee0-7d14-a86b-25f3c09e7b18
update_after:
  - id: new
    path: tool-library/docs/checks.md
criteria:
  - id: new
    text: When a tool with a motor has no sheet, `pnpm check` fails and names that tool.
    proofs:
      - id: 01a1f41f-fee0-7d14-a86b-25f3c09e7b18
        kind: tool
        shows: With the Sander's `sheet` taken out, `pnpm check` prints no line about it before the work. After the work it fails, and its one line about sheets names the Sander on shelf 2.
        runs: tool-library/src/checks/run.ts
  - id: new
    text: The list as it is committed passes `pnpm check`.
    proofs:
      - id: new
        kind: tool
        shows: With `data/tools.json` as committed, `pnpm check` passes and prints no line about a sheet, for tools with a motor or without.
        runs: tool-library/src/checks/run.ts
---

# The check says which tools with a motor have no safety sheet

`pnpm check` will fail when a tool with a motor has no safety sheet in the list, and will say which tool it is. Every such tool is to go out with its sheet, and today each has one, but nothing would notice if the next tool were added without. A small new check, in the same form as the one for names, will read the list before each merge.

## Job

1. Take the Sander's `sheet` out of `data/tools.json`, run `pnpm check`, and see that it says nothing of it.
2. Write `checkSheets` in `src/checks/sheets.ts`, and call it from `src/checks/run.ts`.
3. Run `pnpm check` again, and see it fail and name the Sander.
4. Put the `sheet` back, and see `pnpm check` pass.
5. Add this line to `docs/checks.md`: "- Every tool with a motor has a safety sheet."

## Who gains

- Whoever changes the list, who learns before the merge that a sheet is missing.
- Helpers and members, who can count on a sheet for each tool with a motor.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

**The midpoint, under `checkpoints`:** only the last line changes.

```yaml
  - id: 01a05df0-e943-7692-90c4-70adf53172a3
    when: midpoint
    after:
      id: 01a05cd7-5cec-7ac2-8d04-d3d44878bb79
      plan: 01a05cc4-e277-77d9-9dd1-6b318549a8fc
```

**At the end of `checkpoints`,** just before `stages:`, add:

```yaml
  - id: new
    when: before pull request
    before:
      id: new
      pull_request: 01a1f41f-fee0-7e92-8d37-b1460fca52e9
```

**At the end of `stages`,** just before the closing `---`, add:

```yaml
      - id: 01a1f41f-fee0-7e92-8d37-b1460fca52e9
        place: 3
        work_plans:
          - id: new
            plan: 01a1f41f-fee0-7c3a-9b52-6e81d4a7093f
```

## 3. What I want to say to you

**Before the Implementer starts**
1. Save both changes, then run `pnpm agent-tools:plans --stamp`. It fills in each `id: new` and both versions. If you run it from another checkout, add `--root tool-library=<full path to .agent/plans/tiers>`.
2. Stage everything under `tiers/`, run the command again without `--stamp`, mend any error it names, and commit.

**Where it belongs:** the live delivery plan already takes on "what goes out with a tool, with the list of tools that this rests on". It has room, and the strategic plan above it is agreed, so this needs no new yes. The job waits for neither of the two open work plans and shares no file with them.

**What I found:** all three tools with a motor (Drill, Hedge trimmer and Sander) have a `sheet` in the list, so the new check should pass from the first day.

**What I decided; tell me if you disagree**
- An empty `sheet` counts as none, as an empty name does in the names check.
- The job gets its own pull request, so it can merge without the other two.
- With three work plans, the midpoint moves from the first to the second.
- The proof is `pnpm check` itself, with one sheet taken out for a moment. I saw no test setup in the files here, so I didn't plan a test file.

**What this doesn't cover:** the check sees that a sheet is named in the list, not that the PDF exists or that a helper hands it over. I found no PDFs in this repository.
