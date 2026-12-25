**New file:** `.agent/plans/tiers/work-plans/find-a-tool-1-05.md`

```markdown
---
id: 60a6140c-9059-4f85-a8ea-7382c48ad5e9
type: WorkPlan
title: A search for any other name of a tool finds the tool
number: 5
serves: 09815e57-58f8-427c-a163-3f6eb9775d90
kind: new work
criteria:
  - id: "#c1"
    text: A search for any other name of a tool finds the tool.
    proofs:
      - kind: test
        shows: a search for "pipe wrench" finds the Stillson wrench
      - kind: test
        shows: a search for each name in `src/tools/other-names.json` finds the tool that has that name
edges: []
writes:
  - repository: tool-library
    path: src/tools/other-names.json
  - repository: tool-library
    path: src/tools/search.ts
  - repository: tool-library
    search: the file that holds the tests of `src/tools/search.ts`
estimate_minutes: 8
---

# A search for any other name of a tool finds the tool

A tool will be found by its other names as well as by the name we list it under. Members type "pipe wrench" and find nothing, because we list that tool as "Stillson wrench". The other names of tools will be kept in one file, and the search will look there too.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/tools/other-names.json`, give the Stillson wrench the other name "pipe wrench".
3. Make the search in `src/tools/search.ts` look at the other names as well as the listed ones, so that the test passes.
4. Add the test that searches for each name in `src/tools/other-names.json` and expects the tool that has it.

## Inputs

- `src/tools/search.ts`: the search as it is now.
- `src/tools/other-names.json`: the place for the other names. A tool can have more than one.
- In October 2026, 40 searches found nothing because the member used another name for a tool.

## Proof first

A test that searches for "pipe wrench" and expects the Stillson wrench. It fails before the search is changed.

## Who gains

- Members find a tool by the name they know.
- The desk is asked less often for tools that the search did not find.

## When it stops

It stops if two tools have to share one name, since somebody then has to choose between them. The Implementer tells the Coordinator which name and which tools.
```

**Changed file:** `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`

`stages` and `midpoint`, as they will stand (one line added at the end of the stage; the midpoint moves to the third of the five):

```yaml
stages:
  - - 58c2c613-7ac9-4520-a1a1-79d5f5a5cec4
    - 84d4fee8-95d9-44b8-a2f7-2281bb49528f
    - 4085aadc-cdba-4ddb-aab7-dbb46def383f
    - e1f32f4e-5224-489e-a7ba-ee6db111ce53
    - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
midpoint: 4085aadc-cdba-4ddb-aab7-dbb46def383f
```

The entry `"#B"` in `pull_requests`, as it will stand (one line added at the end):

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 4085aadc-cdba-4ddb-aab7-dbb46def383f
      - e1f32f4e-5224-489e-a7ba-ee6db111ce53
      - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
```

**For you to decide:** does any of the other four jobs also change `src/tools/search.ts` or its tests? I could not see their files. If one does, the two cannot run at the same time, and `edges: []` in the new file becomes the following, with one entry for each such job:

```yaml
edges:
  - kind: conflict
    plan: <the id of that job>
    result: both change `src/tools/search.ts` or its tests
```
