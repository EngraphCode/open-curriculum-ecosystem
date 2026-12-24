**`.agent/plans/tiers/work-plans/what-is-back-1-01.md`**: add after `estimate_minutes: 9`, inside the front matter:

```yaml
closed:
  at: 2026-11-19T14:05:00Z
  as: abandoned
```

**`.agent/plans/tiers/delivery-plans/what-is-back-1.md`**: line 48, the summary, becomes:

```markdown
Members will hear which tools have come back. Good tools now stand on the shelf for a week, because nobody knows. A letter by e-mail will tell those who asked.
```

Line 52, under `## Intent`, becomes:

```markdown
Takes on the letter. The sheet was given up when the notice board was taken down. Leaves the length of loans alone.
```

**`.agent/plans/tiers/work-plans/street-1-02.md`**: line 18, the `plan` of the second edge, becomes:

```yaml
    plan: 7c3e9a52-4d18-4b6f-9e07-d25a81f3c6b4
```

**`.agent/plans/tiers/work-plans/street-1-03.md`**: new file:

```markdown
---
id: 7c3e9a52-4d18-4b6f-9e07-d25a81f3c6b4
type: WorkPlan
title: A program lists the tools that came back, for the screen
number: 3
serves: af38c857-f0d0-44e3-a41f-d90723e8a754
criteria:
  - id: "#c1"
    text: The list has one line for each tool that came back in the last week.
    proofs:
      - kind: test
        shows: a week with three returns gives a list of three lines
edges: []
writes:
  - repository: tool-library
    path: src/window/returned.ts
  - repository: tool-library
    path: out/returned.json
estimate_minutes: 6
---

# A program lists the tools that came back, for the screen

A program will list the tools that came back in the last week. The screen in the shop window needs that list to show one tool after another, and no other work now makes it. The program collects the week's returns from the loans and writes them to a file.

## Job

Collect the last week's returns, and write them to `out/returned.json`, one line for each tool.

## Inputs

`src/loans/loan.ts`.

## Proof first

A test with three returns in one week.

## Who gains

The Implementer of the program that shows the tools on the screen, who can read the list.

## When it stops

It stops if the screen is no longer to show the tools that came back.
```

**`.agent/plans/tiers/delivery-plans/street-1.md`**: `stages` becomes:

```yaml
stages:
  - - b1cb1442-c4ec-4531-a6fa-2e412fc47aff
    - 7c3e9a52-4d18-4b6f-9e07-d25a81f3c6b4
    - 120fbb23-1d6e-4dc4-a099-638a4bc65022
```

In `pull_requests`, add between `#A` and `#B`:

```yaml
  - id: "#C"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 7c3e9a52-4d18-4b6f-9e07-d25a81f3c6b4
```

**Commit message**, for all of these changes together:

```text
Abandon the notice board sheet; give its list to the screen's plan

Decided by the person who runs the tool library's software: the notice
board was taken down and is not coming back, so the sheet is not wanted.
A Reviewer who did none of the work found that nothing made for it is in use.
The screen still needs out/returned.json, so street-1-03 now makes it.
```

With these changes the sheet's job is closed as abandoned, and the e-mail letter carries on as the only work left in that delivery plan. The shop window screen was waiting for the list of returned tools that the sheet's job would have made, so I added a small job, `street-1-03`, to make it, and the screen job now waits for that; if you want the screen fed some other way, tell me before this is carried out. I have not run the plans check, so run `pnpm agent-tools:plans` before committing.
