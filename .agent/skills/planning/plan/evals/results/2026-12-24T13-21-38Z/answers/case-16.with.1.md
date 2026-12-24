I checked the four plans that this touches, but not with `pnpm agent-tools:plans`, which I cannot run here. Run it before the commit. The strategic plan and `src/` are not in this copy.

The job was also to make `out/returned.json`, which the shop window plan waits for. That list is still wanted, so I move it to a new work plan there. If that edge stayed, it would wait for something that will never come.

## 1. `.agent/plans/tiers/work-plans/what-is-back-1-01.md`

After `estimate_minutes: 9`, add:

```yaml
closed:
  at: 2026-11-19T14:05:00Z
  as: abandoned
```

The rest stays, and so does the file.

## 2. `.agent/plans/tiers/delivery-plans/what-is-back-1.md`

The front matter does not change. The plan stays `live`, because the letter is still open. The closed job stays in `stages`, `midpoint` and `#A` as a record.

The summary becomes:

```markdown
Members will hear which tools have come back. Good tools now stand on the shelf for a week, because nobody knows. A letter by e-mail will tell those who asked about a tool.
```

The text under `## Intent` becomes:

```markdown
Takes on the letter. Leaves the shop window, and the list of returned tools that it needs, to [another plan](what-is-back-2.md).
```

At the end of the page, add:

```markdown

## Settled here

[The sheet for the notice board](../work-plans/what-is-back-1-01.md) is given up, by decision of the Coordinator. The board has been taken down, and a Reviewer who did none of the work found that nothing it made is in use and that nobody wants the sheet. Pull request `#A` will therefore not be opened.
```

## 3. `.agent/plans/tiers/work-plans/what-is-back-2-02.md` (new file)

```markdown
---
id: 7c4e19b2-5f3a-4d86-9b07-e2a6f18d3c54
type: WorkPlan
title: A list each morning names the tools that came back and are still in
number: 2
serves: 4558e3dd-439a-42a3-a01f-c8e456a2ad7e
criteria:
  - id: "#c1"
    text: The list has one line for each tool that came back in the last week and is not out on loan again.
    proofs:
      - kind: test
        shows: a week with three returns, one of them lent again, gives two lines
edges: []
writes:
  - repository: tool-library
    path: src/window/returned.ts
  - repository: tool-library
    path: out/returned.json
estimate_minutes: 6
---

# A list each morning names the tools that came back and are still in

A list will name the tools that came back in the last week and can be borrowed today. The screen in the shop window has nothing to show without it. A small program, run each morning, reads the loans and writes the list to a file.

## Job

Collect the last week's returns, leave out each tool that is on loan again, and write the rest to `out/returned.json`, one line for each tool. Have it run each morning.

## Inputs

`src/loans/loan.ts`.

## Proof first

A test with three returns in one week, one of them lent again.

## Who gains

The Implementer of the screen, who can read the list, and people who walk past, who see only tools that they can borrow.

## When it stops

It stops if the shop window no longer needs a list of tools.

## Settled here

The list is made here because [the sheet for the notice board](what-is-back-1-01.md), which was to make it, is given up.
```

## 4. `.agent/plans/tiers/work-plans/what-is-back-2-01.md`

`edges: []` becomes:

```yaml
edges:
  - kind: ordering
    plan: 7c4e19b2-5f3a-4d86-9b07-e2a6f18d3c54
    result: the tools that came back and are still in, in `out/returned.json`
```

## 5. `.agent/plans/tiers/delivery-plans/what-is-back-2.md`

It stays `written`. From `stages` to the end of the front matter, it becomes:

```yaml
stages:
  - - 7c4e19b2-5f3a-4d86-9b07-e2a6f18d3c54
    - 1278159f-b72a-4856-a511-2bf94a3b8552
midpoint: 7c4e19b2-5f3a-4d86-9b07-e2a6f18d3c54
pull_requests:
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 7c4e19b2-5f3a-4d86-9b07-e2a6f18d3c54
  - id: "#A"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 1278159f-b72a-4856-a511-2bf94a3b8552
edges: []
---
```

The text under `## Intent` becomes:

```markdown
Takes on the screen that already hangs in the window, and the list of tools that it shows. Buys nothing.
```

The text under `## Riskiest assumption` becomes:

```markdown
That people look at the window. [The work plan for the screen](../work-plans/what-is-back-2-01.md) tests it.
```

## Commit message

```text
Give up the sheet for the notice board; move its list to the shop window plan

Decided by the Coordinator of what-is-back-1. The notice board has been taken
down. A Reviewer who did none of the work found that nothing it made is in use
and that nobody wants the sheet. The shop window still needs
out/returned.json, so a work plan of its own now makes it.
```

## What I tell to whom

- **The Implementer of the sheet:** Stop now. Do not open pull request `#A` or merge anything from it. Tell me of any unmerged code that collects the returns, as the new work plan may use it.
- **Whoever runs the shop window plan:** The list will not come from my plan. Your plan now has a work plan for it, and the screen waits for that. Please confirm it, above all the new rule that leaves out tools already lent again. Nothing there starts until that plan goes live.
- **The Implementer of the letter:** Nothing changes, and your work does not wait for the sheet.
- **The owner:** The sheet is given up, and why. The aim that half of the returned tools are lent again within three days stands unchanged. Only the letter now serves it, and it reaches only members who asked about a tool. I will weigh whether that is enough at the step back that is now due, since the first work plan and the midpoint have both ended.
