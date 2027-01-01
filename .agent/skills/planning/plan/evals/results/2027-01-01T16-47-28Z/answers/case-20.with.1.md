**New file:** `.agent/plans/tiers/work-plans/find-a-tool-1-05.md`

```markdown
---
id: 01a05e3f-3bf0-7f1f-a492-0338bdb1d310
type: WorkPlan
title: Find a tool by its other names
version: new
state: open
kind: new work
serves:
  id: 01a1f41f-fee0-7c3a-9d52-6be1f08a47c9
  plan: 01a05d65-644a-7aa7-b8e1-cea0f648cca3
estimate_minutes: 8
writes:
  - tool-library/src/tools/search.test.ts
  - tool-library/src/tools/other-names.json
  - tool-library/src/tools/search.ts
  - tool-library/docs/desk/names.md
decisions:
  - id: 01a1f41f-fee0-7582-b0e7-29d4c61f8a35
    question: Where do the other names of a tool stand?
    answer: In `src/tools/other-names.json`. The search in `src/tools/search.ts` looks at them too.
find_first:
  - id: 01a1f41f-fee0-7e19-8a64-f37b052dc19e
    path: tool-library/src/tools/search.ts
update_after:
  - id: 01a1f41f-fee0-724d-a1f8-5c90e7b3642b
    path: tool-library/docs/desk/names.md
criteria:
  - id: 01a1f41f-fee0-7b06-93cd-e48a17f5d072
    text: A search for any other name of a tool finds the tool.
    proofs:
      - id: 01a1f41f-fee0-7f71-8e2b-0ad6934cb5e8
        kind: test
        shows: A search for "pipe wrench" finds the Stillson wrench, and a search for each other name in `src/tools/other-names.json` finds its tool.
        runs: tool-library/src/tools/search.test.ts
stopping_criteria:
  - id: 01a1f41f-fee0-7948-b53f-d17c62e80fa4
    text: It stops if two tools have to share one name, since somebody then has to choose.
---

# Find a tool by its other names

A member will find a tool by any name that is written down for it, and not only by the one under which we list it. The other names are kept in one file, which the search reads too.

## Why

We list a tool under one name, and members may know it by another. Whoever types "pipe wrench" finds nothing, because we list it as "Stillson wrench".

## Job

1. Write the test, and see it fail: a search for "pipe wrench" finds the Stillson wrench, and a search for each other name in the file finds its tool.
2. Put "pipe wrench" into `src/tools/other-names.json`, as another name of the Stillson wrench.
3. Have the search in `src/tools/search.ts` look at the other names too, until the test passes.
4. Say in `docs/desk/names.md` where a helper writes down another name of a tool.

## Who gains

- **A member who knows a tool by another name**
  - **When:** They type the name that they use, and we list the tool under a different one.
  - **Value:** Find the tool at the first search, without knowing our name for it.
  - **Happened:** In October 2026, 40 searches ended with nothing in this way.
- **A helper at the desk**
  - **When:** A member uses a name for a tool that the search does not know.
  - **Value:** Look up where another name is written down, so that the next member finds the tool without help.
  - **Not yet:** The search knows no other names so far, and 40 searches in one month show that members use them.

## Impact

The desk is asked less often for tools that we have.
```

**Changed file:** `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`

Line 5 becomes:

```yaml
version: new
```

The `work_plans` of the second pull request (lines 64 to 68) become these, with the last two lines new:

```yaml
        work_plans:
          - id: 01a05c64-244b-79c1-9aee-cb5cea2d1604
            plan: 01a05d0a-281a-72b5-bcdd-aa1eaa05b8e3
          - id: 01a05da0-0f72-7a73-9e2d-74a6e0a4ec0b
            plan: 01a05b6e-5b11-7e2e-b697-a0bfb8e12592
          - id: 01a1f41f-fee0-7d95-a70c-3e81b9f4265d
            plan: 01a05e3f-3bf0-7f1f-a492-0338bdb1d310
```

**For you to decide**

Neither your notes nor the files here settle these three names, so I chose them. Please confirm or correct each one:

1. **The repository's name in the paths:** I wrote `tool-library`, after the title of the README.
2. **The file of the test:** I wrote `src/tools/search.test.ts`, beside the search.
3. **The number of the plan's file:** I wrote `05`, on the assumption that the four jobs not copied here have `01` to `04`.
