**New file:** `.agent/plans/tiers/work-plans/find-a-tool-1-05.md`

```markdown
---
id: 01a05e3f-3bf0-7f1f-a492-0338bdb1d310
type: WorkPlan
title: A search finds a tool by any of its names
version: new
state: open
kind: new work
serves:
  id: new
  plan: 01a05d65-644a-7aa7-b8e1-cea0f648cca3
estimate_minutes: 8
writes:
  - tool-library/src/tools/other-names.json
  - tool-library/src/tools/search.ts
  - tool-library/src/tools/search.test.ts
  - tool-library/docs/desk/names.md
decisions:
  - id: new
    question: Where are the other names of a tool written down?
    answer: In `src/tools/other-names.json`. A tool can have more than one.
  - id: new
    question: What makes a search find a tool by another name?
    answer: The search in `src/tools/search.ts` looks at the other names too, as well as at the name under which the tool is listed.
find_first:
  - id: new
    path: tool-library/src/tools/search.ts
proof_first:
  - id: new
    proof: 01a1f41f-fee0-7c3a-9b52-6e1f84d7a093
update_after:
  - id: new
    path: tool-library/docs/desk/names.md
criteria:
  - id: new
    text: A search for any other name of a tool finds the tool.
    proofs:
      - id: 01a1f41f-fee0-7c3a-9b52-6e1f84d7a093
        kind: test
        shows: A search for "pipe wrench" finds the Stillson wrench. Before the work, this test fails.
        runs: tool-library/src/tools/search.test.ts
      - id: new
        kind: test
        shows: For each name in `src/tools/other-names.json`, a search for it finds the tool that has it.
        runs: tool-library/src/tools/search.test.ts
stopping_criteria:
  - id: new
    text: It stops if two tools have to share one name, since somebody then has to choose.
---

# A search finds a tool by any of its names

A search on the website will find a tool by its other names, and not only by the one under which we list it. Members type "pipe wrench" and find nothing, because we list it as "Stillson wrench": last month 40 searches ended like that. The other names will be kept in one file, and the search will look at them too.

## Job

1. Read `src/tools/search.ts`.
2. Write the test that a search for "pipe wrench" finds the Stillson wrench, and see it fail.
3. Write "pipe wrench" in `src/tools/other-names.json` as another name of the Stillson wrench.
4. Make the search in `src/tools/search.ts` look at the other names too, until the test passes.
5. Add the test that goes through every name in `src/tools/other-names.json`, and see it pass.
6. Say in `docs/desk/names.md` where a helper writes down another name for a tool.

If two tools have to share one name, stop, and tell the Coordinator which tools and which name.

## Who gains

- Members find a tool by the name that they know.
- The desk is asked less, and its helpers can see where another name is written down.
```

**Changed file:** `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`

Line 5 becomes:

```yaml
version: new
```

In `stages`, the second pull request, lines 62 to 68, becomes these nine lines:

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

1. **Does another open job also change one of these files?** I can't see the other four, and `src/tools/search.ts` is the likeliest. If one does, and neither has to wait for the other, add this to the new plan after `stopping_criteria`, with that job's id. Without it, the plans command refuses the two:

   ```yaml
   conflicts_with:
     - id: new
       plan: <id of that job>
   ```

2. **Are these two names right?** Neither is in your notes or the files here. I took `tool-library` as the repository's name from the README's title, and `src/tools/search.test.ts` as the place for the tests. If either is wrong, change it wherever it stands in the new plan.
