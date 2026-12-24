**New file: `.agent/plans/tiers/work-plans/find-a-tool-1-05.md`**

```markdown
---
id: 60a6140c-9059-4f85-a8ea-7382c48ad5e9
type: WorkPlan
title: A search for another name of a tool finds the tool
number: 5
serves: 09815e57-58f8-427c-a163-3f6eb9775d90
kind: new work
criteria:
  - id: "#c1"
    text: A search for any other name of a tool finds the tool.
    proofs:
      - kind: test
        shows: a search for each name in `src/tools/other-names.json` finds the tool that has it, and "pipe wrench" finds the Stillson wrench
edges: []
writes:
  - repository: tool-library
    path: src/tools/other-names.json
  - repository: tool-library
    path: src/tools/search.ts
  - repository: tool-library
    search: the file that holds the tests of `src/tools/search.ts`, or a new one where the repository keeps its tests
estimate_minutes: 8
---

# A search for another name of a tool finds the tool

The search will find a tool by its other names as well as by the name we list. Members type "pipe wrench" and find nothing, because we list that tool as "Stillson wrench"; 40 searches ended like that in October 2026. We will keep the other names of tools in one file, and the search will look there too, starting with a test that fails today.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/tools/other-names.json`, give the Stillson wrench the other name "pipe wrench".
3. Make the search in `src/tools/search.ts` look at the other names too, and see the test pass.
4. Extend the test to every name in `src/tools/other-names.json`, and see it pass.

## Inputs

- `src/tools/search.ts`: the search as it is now.
- `src/tools/other-names.json`: the place for the other names of tools.
- [The delivery plan](../delivery-plans/find-a-tool-1.md): what the whole of this work is for.

## Proof first

A test that searches for "pipe wrench" and expects the Stillson wrench. It fails before the change, because the search finds nothing.

## Who gains

- Members, who can find a tool by whichever of its names they know.
- The desk, which is asked less.

## When it stops

It stops if two tools have to share one name, since somebody then has to choose between them. The Implementer does not choose, and tells the Coordinator which tools and which name.
```

**Changed file: `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`**

`stages` and `midpoint`, as they will stand:

```yaml
stages:
  - - 58c2c613-7ac9-4520-a1a1-79d5f5a5cec4
    - 84d4fee8-95d9-44b8-a2f7-2281bb49528f
    - 4085aadc-cdba-4ddb-aab7-dbb46def383f
    - e1f32f4e-5224-489e-a7ba-ee6db111ce53
    - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
midpoint: 4085aadc-cdba-4ddb-aab7-dbb46def383f
```

The entry `#B` in `pull_requests`, as it will stand:

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 4085aadc-cdba-4ddb-aab7-dbb46def383f
      - e1f32f4e-5224-489e-a7ba-ee6db111ce53
      - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
```

**For you to decide**

Does any of the four earlier jobs also change `src/tools/search.ts` or its tests? I cannot see their files. If one does, the two must not run at the same time, and `edges: []` in the new file should become this, with one entry for each such job:

```yaml
edges:
  - kind: conflict
    plan: <the id of that job>
    result: both change `src/tools/search.ts` or its tests
```
