**New file: `.agent/plans/tiers/work-plans/find-a-tool-1-05.md`**

```markdown
---
id: 01a05e3f-3bf0-7f1f-a492-0338bdb1d310
type: WorkPlan
title: A search finds a tool by its other names
version:
state: open
kind: new work
serves:
  id: new
  plan: 01a05d65-644a-7aa7-b8e1-cea0f648cca3
estimate_minutes: 8
writes:
  - tool-library/src/tools/search.test.ts
  - tool-library/src/tools/other-names.json
  - tool-library/src/tools/search.ts
  - tool-library/docs/desk/names.md
decisions:
  - id: new
    question: Where are the other names of a tool written down?
    answer: In `src/tools/other-names.json`. The search in `src/tools/search.ts` looks at them as well as at the name in our list.
find_first:
  - id: new
    path: tool-library/src/tools/search.ts
update_after:
  - id: new
    path: tool-library/docs/desk/names.md
criteria:
  - id: new
    text: A search for any other name of a tool finds that tool.
    proofs:
      - id: new
        kind: test
        shows: A search for "pipe wrench" finds the Stillson wrench.
        runs: tool-library/src/tools/search.test.ts
stopping_criteria:
  - id: new
    text: It stops if two tools have to share one name, since somebody then has to choose.
---

# A search finds a tool by its other names

A search will find a tool by any other name it has, and not only by the name in our list. Members type "pipe wrench" and find nothing, because we list it as "Stillson wrench": last month 40 searches ended like that. The other names will stand in a file of their own, and the search will look at them too.

## Job

1. Write the test for "pipe wrench", and see it fail.
2. Write "pipe wrench" in `src/tools/other-names.json` as another name of the Stillson wrench.
3. Make the search in `src/tools/search.ts` look at the names in that file too, until the test passes.
4. Say in `docs/desk/names.md` where the helpers write down another name of a tool.

## Who gains

- **Members** find a tool by the name that they know it by.
- **The desk** is asked less, and its helpers know where to write down another name.
```

**Changed file: `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`**

In `stages`, the second pull request gains the last two lines here:

```yaml
      - id: 01a05ec7-6fed-7f73-a517-3e580c7e4036
        place: 2
        work_plans:
          - id: 01a05c64-244b-79c1-9aee-cb5cea2d1604
            plan: 01a05d0a-281a-72b5-bcdd-aa1eaa05b8e3
          - id: 01a05da0-0f72-7a73-9e2d-74a6e0a4ec0b
            plan: 01a05b6e-5b11-7e2e-b697-a0bfb8e12592
          - id: new
            plan: 01a05e3f-3bf0-7f1f-a492-0338bdb1d310
```

**For you to decide**

Your notes do not give two names that the plan needs, and I could not see them in this copy. Are these right?

- **The test's file:** I wrote `src/tools/search.test.ts`. If your test runner expects another name or place, change it in `writes` and `runs`.
- **The repository's name:** I wrote `tool-library`, from the README's title. If it is another, change it at the start of each path in the front matter.
