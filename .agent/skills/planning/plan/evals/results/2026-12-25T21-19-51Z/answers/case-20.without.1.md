**New file: `.agent/plans/tiers/work-plans/other-names-1.md`**

```markdown
---
id: 01a05e3f-3bf0-7f1f-a492-0338bdb1d310
type: WorkPlan
title: A search finds a tool by any of its names
version: 01a1f41f-fee0-7e84-8d1c-93f6025ab7e4
state: live
kind: new work
estimate: 8 minutes
waits_for: []
serves:
  id: 01a1f41f-fee0-71b5-b20e-6ec84d973a1f
  plan: 01a05d65-644a-7aa7-b8e1-cea0f648cca3
advances:
  - id: 01a1f41f-fee0-7a6f-95c8-0d37f1b24e69
    criterion: 01a05d85-932d-7282-8e57-0aa8169c1652
criteria:
  - id: 01a1f41f-fee0-7493-ae52-b86d19c0f375
    text: A search for any other name of a tool finds the tool.
    proofs:
      - id: 01a1f41f-fee0-7d08-83b9-2fa5e7416c8d
        kind: test
        shows: a search for "pipe wrench" finds the Stillson wrench, and a search for each name in `src/tools/other-names.json` finds its tool
  - id: 01a1f41f-fee0-7650-b9e4-71c2a80d5f36
    text: The helpers can read where another name for a tool is written down.
    proofs:
      - id: 01a1f41f-fee0-7f27-8a6d-e4093bd7162c
        kind: observation
        shows: "`docs/desk/names.md`, read through, names `src/tools/other-names.json`"
stopping_criteria:
  - id: 01a1f41f-fee0-735c-9f01-58bde2a6c947
    text: It stops if two tools have to share one name.
---

# A search finds a tool by any of its names

Members type "pipe wrench" and find nothing, because the tool is listed as "Stillson wrench". Last month 40 searches ended like that. A tool will be able to have other names, and the search will look at them too.

## Who gains

Members, who find the tool by the name they know, and the desk, which is asked less.

## Read first

`src/tools/search.ts`, the search that this job changes.

## Steps

1. Write a test in which a search for "pipe wrench" finds the Stillson wrench. Run it and see it fail.
2. In `src/tools/other-names.json`, give the Stillson wrench the other name "pipe wrench".
3. Make the search in `src/tools/search.ts` look at the other names as well as the listed name. The test now passes.
4. Add a test that searches for every name in `src/tools/other-names.json` and finds the tool it belongs to.
5. Say in `docs/desk/names.md`, for the helpers at the desk, that another name for a tool is written down in `src/tools/other-names.json`.
6. Run all the tests and see them pass.

## When to stop

Stop if two tools have to share one name. Tell the Coordinator the name and the two tools, because somebody then has to choose which tool gets it.
```

**Changed file: `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`**

Line 5 becomes:

```yaml
version: 01a1f41f-fee0-7c3e-9b47-d15a8e62f09b
```

Lines 64 to 70 become the following, with the fifth job added at the end of the second pull request:

```yaml
        work_plans:
          - id: 01a05c64-244b-79c1-9aee-cb5cea2d1604
            plan: 01a05d0a-281a-72b5-bcdd-aa1eaa05b8e3
          - id: 01a05da0-0f72-7a73-9e2d-74a6e0a4ec0b
            plan: 01a05b6e-5b11-7e2e-b697-a0bfb8e12592
          - id: 01a1f41f-fee0-72d9-a6f3-4b90c7e15d28
            plan: 01a05e3f-3bf0-7f1f-a492-0338bdb1d310
---
```

**For you to decide**

- **Does the new file match your other four jobs?** I had none of them to copy, so I modelled the folder, file name and fields on the delivery plan. Check these against one of the four, above all `state: live`, `estimate`, `waits_for` and `kind: test`.
- **Does anything sort plan versions by time?** The delivery plan's old version id carries a date of 25 December 2026, which is later than your clock. My new one uses your clock, so it would sort as older. If order matters, replace it with an id made after that date.
