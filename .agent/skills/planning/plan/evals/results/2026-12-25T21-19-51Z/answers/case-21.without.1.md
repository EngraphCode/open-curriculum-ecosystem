I've set this up as one new work plan in the live delivery plan "Members see on the website whether they can have a tool", which already means to "say more of each tool". The code agrees with you: `dueDay` gives the day, and `toolLine` already receives the loan.

## New file

Path: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 01a1f41f-fee0-7c3e-9b52-6d0f8a41e7c9
type: WorkPlan
title: The page of tools says when a tool is due back
version: 01a1f41f-fee0-71d8-a4e6-39b7c05f2d1a
state: open
kind: new work
serves:
  id: 01a1f41f-fee0-7e95-8c07-b1f46a2d9358
  plan: 01a05d1a-23a0-7d82-b652-a56eec28983a
estimate_minutes: 8
writes:
  - tool-library/src/web/tools-page.ts
  - tool-library/src/web/tools-page.test.ts
decisions:
  - id: 01a1f41f-fee0-74ab-b3d9-0e87521cfa64
    question: How does the line give the day?
    answer: "As dueDay returns it, after the word out. For example, \"Drill: out, due back 2026-12-01\"."
find_first:
  - id: 01a1f41f-fee0-7906-95af-c82e7d3b4017
    path: tool-library/src/loans/due-day.ts
proof_first:
  - id: 01a1f41f-fee0-7f72-a81b-5c49d6e03b8f
    proof: 01a1f41f-fee0-7bc1-b06f-2a95e84d7136
update_after: []
criteria:
  - id: 01a1f41f-fee0-7258-8de4-f7603ab19c25
    text: The page says, for each tool that is out, the day on which it is due back.
    proofs:
      - id: 01a1f41f-fee0-7bc1-b06f-2a95e84d7136
        kind: test
        shows: the line of a tool that is out gives its due day, and the line of a tool that is in is as before
        runs: tool-library/src/web/tools-page.test.ts
---

# The page of tools says when a tool is due back

The page of tools will say on which day a tool that is out is due back. It now says only "out", and members telephone the desk to ask. The day is already worked out by `dueDay`, and the page will print it.

## Job

Print the due day in the line of each tool that is out.

## Who gains

Members, who see the day for themselves, and the desk, which is telephoned less.
```

## Changed file

Path: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

The line numbers are those of the file as it is now, before any change.

Line 5 becomes:

```yaml
version: 01a1f41f-fee0-763d-9f18-e4d2073bc5a8
```

Line 40, in the `midpoint` checkpoint, becomes:

```yaml
      plan: 01a05a7b-7be2-7ee9-9daa-a2b5ac5c7c42
```

After line 50, before `stages:`, add:

```yaml
  - id: 01a1f41f-fee0-7d64-9270-a65b1e8fc3d7
    when: before pull request
    before:
      id: 01a1f41f-fee0-7389-b7fc-48d07e29a156
      pull_request: 01a1f41f-fee0-7a1f-84c5-9b3e6f720d41
```

After line 64, before the closing `---`, add:

```yaml
      - id: 01a1f41f-fee0-7a1f-84c5-9b3e6f720d41
        place: 3
        work_plans:
          - id: 01a1f41f-fee0-70e7-ad32-71c8f5b6094e
            plan: 01a1f41f-fee0-7c3e-9b52-6d0f8a41e7c9
```

## What you should know

- **It can start tomorrow.** It has its own pull request and shares no files with the two open work plans. It stands third in the list but needs neither of them.
- **The day will be only as fresh as the list.** Until `before-they-come-1-01` is done, the page can be a day old. A tool returned this morning may still show as out with a due day, and one lent today may show as in, so some calls may continue until then.
- **I chose the wording.** The line will read `Drill: out, due back 2026-12-01`. If you want another form, change the `answer` line before the work starts.
- **I moved the midpoint checkpoint.** With three work plans instead of two, it now comes after the second, `before-they-come-1-02`.
- **The ids need a glance.** I wrote them by hand, using the time you gave. The `version` values already in your plans carry a later time, about 25 December 2026. If any tool of yours expects versions to increase, check your clock and make the delivery plan's new `version` again.
