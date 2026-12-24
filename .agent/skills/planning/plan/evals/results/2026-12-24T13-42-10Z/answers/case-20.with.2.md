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
    text: A search for any other name of a tool finds that tool.
    proofs:
      - kind: test
        shows: A search for "pipe wrench" finds the Stillson wrench.
      - kind: test
        shows: For every name in `src/tools/other-names.json`, a search for it finds the tool it belongs to.
edges: []
writes:
  - repository: tool-library
    path: src/tools/other-names.json
  - repository: tool-library
    path: src/tools/search.ts
  - repository: tool-library
    search: the file that holds the tests of `src/tools/search.ts`, or a new one where the repository keeps its tests if there is none
estimate_minutes: 8
---

# A search for any other name of a tool finds the tool

A member will find a tool by any of the names we hold for it, and not only by the one we list it under. Members now type "pipe wrench" and find nothing, because we list that tool as "Stillson wrench"; in October 2026, 40 searches ended like that. The other names of each tool will be kept in one file, and the search will look at them too.

## Job

1. Write the tests under "Proof first", and see the one for "pipe wrench" fail.
2. In `src/tools/other-names.json`, give the Stillson wrench the other name "pipe wrench".
3. Change `src/tools/search.ts` so that it compares what the member typed with these names as well as with the listed name.
4. Run the tests until they pass.

## Inputs

- `src/tools/search.ts`: the search as it is now.
- `src/tools/other-names.json`: the place for other names. A tool can have more than one.

## Proof first

First, a test that searches for "pipe wrench" and expects the Stillson wrench. It fails before the change. Then a test that goes through every name in `src/tools/other-names.json`, searches for it, and expects its tool.

## Who gains

- Members can look for a tool by the name they know.
- The desk is asked less often for tools that the website lists under another name.

## When it stops

It stops if two tools have to share one name, since somebody then has to choose between them. The Implementer tells the Coordinator which tools and which name, and does not choose.
```

**Changed file:** `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`

In the front matter, `stages` and `midpoint` will stand as:

```yaml
stages:
  - - 58c2c613-7ac9-4520-a1a1-79d5f5a5cec4
    - 84d4fee8-95d9-44b8-a2f7-2281bb49528f
    - 4085aadc-cdba-4ddb-aab7-dbb46def383f
    - e1f32f4e-5224-489e-a7ba-ee6db111ce53
    - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
midpoint: 4085aadc-cdba-4ddb-aab7-dbb46def383f
```

In `pull_requests`, the entry `"#B"` will stand as:

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 4085aadc-cdba-4ddb-aab7-dbb46def383f
      - e1f32f4e-5224-489e-a7ba-ee6db111ce53
      - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
```

**For you to decide:** does any of the first four jobs also change `src/tools/search.ts`? I could not see their files. If one does, the two cannot run at the same time. In the new file, replace `edges: []` with this, once for each such job:

```yaml
edges:
  - kind: conflict
    plan: <the id of that job>
    result: both change `src/tools/search.ts`
```
