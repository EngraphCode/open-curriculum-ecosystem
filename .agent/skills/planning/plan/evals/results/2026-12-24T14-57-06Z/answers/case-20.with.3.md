**New file: `.agent/plans/tiers/work-plans/find-a-tool-1-05.md`**

```markdown
---
id: 60a6140c-9059-4f85-a8ea-7382c48ad5e9
type: WorkPlan
title: A search finds a tool by any of its other names
number: 5
serves: 09815e57-58f8-427c-a163-3f6eb9775d90
kind: new work
criteria:
  - id: "#c1"
    text: A search for any other name of a tool finds that tool.
    proofs:
      - kind: test
        shows: a search for "pipe wrench" finds the Stillson wrench, and a search for each name in `src/tools/other-names.json` finds the tool that has it
edges: []
writes:
  - repository: tool-library
    path: src/tools/other-names.json
  - repository: tool-library
    path: src/tools/search.ts
  - repository: tool-library
    search: the test file for `src/tools/search.ts`
estimate_minutes: 8
---

# A search finds a tool by any of its other names

A tool on the website will be found by the other names that people have for it, as well as by the one we list. Members type "pipe wrench" and find nothing, because we list that tool as "Stillson wrench"; 40 searches ended like that in October 2026. The other names will be kept in a file of their own, and the search will look at them too.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/tools/other-names.json`, give the Stillson wrench the other name "pipe wrench".
3. Make the search in `src/tools/search.ts` look at the other names as well as the listed one, until the test passes.
4. Add a test that goes through every name in `src/tools/other-names.json` and checks that a search for it finds its tool.

## Inputs

- `src/tools/search.ts`: the search.
- `src/tools/other-names.json`: the place for other names. A tool can have more than one.

## Proof first

A test that searches for "pipe wrench" and expects the Stillson wrench. It fails before the change, because the search finds nothing.

## Who gains

- Members find a tool by the name they know it by.
- The desk is asked less often for tools that the website can find.

## When it stops

It stops if two tools have to share one name, since somebody then has to choose between them. The Implementer does not choose, and tells the Coordinator which tools and which name.
```

**Changed file: `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`**

Lines 28 to 33 become these. The new work plan joins the one stage, and the midpoint moves to the third of the five.

```yaml
stages:
  - - 58c2c613-7ac9-4520-a1a1-79d5f5a5cec4
    - 84d4fee8-95d9-44b8-a2f7-2281bb49528f
    - 4085aadc-cdba-4ddb-aab7-dbb46def383f
    - e1f32f4e-5224-489e-a7ba-ee6db111ce53
    - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
midpoint: 4085aadc-cdba-4ddb-aab7-dbb46def383f
```

The entry for the second pull request, lines 41 to 46 before the change, becomes:

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 4085aadc-cdba-4ddb-aab7-dbb46def383f
      - e1f32f4e-5224-489e-a7ba-ee6db111ce53
      - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
```
