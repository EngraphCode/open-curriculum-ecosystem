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
        shows: a search for each name in `src/tools/other-names.json` finds the tool it belongs to, and "pipe wrench" finds the Stillson wrench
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

# A search for another name of a tool finds the tool

A tool will be found by its other names, and not only by the name we list it under. Members who type "pipe wrench" now find nothing, because we call it a "Stillson wrench", so they think we do not have it or have to ask the desk. We will keep a list of the other names that tools go by, and the search will look there too.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/tools/other-names.json`, give the Stillson wrench the other name "pipe wrench".
3. Make the search in `src/tools/search.ts` look at the names in that file as well as the names we list.
4. Extend the test to every name in the file, and see it pass.

## Inputs

- `src/tools/search.ts`, the search as it is now.
- `src/tools/other-names.json`, the place for other names. A tool can have more than one.
- The count of searches: 40 in October 2026 found nothing because the tool is listed under another name. It comes from the notes given to the Coordinator on 2026-11-19.

## Proof first

A test that searches for "pipe wrench" and expects the Stillson wrench. It fails before the search is changed.

## Who gains

- Members find a tool by whichever of its names they know.
- The desk is asked less often for tools that are on the website.

## When it stops

It stops if two tools have to share one name, since somebody then has to choose which tool the name finds.
```

**Changed file: `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`**

`stages` gains its last line, and `midpoint` moves to the third of the five:

```yaml
stages:
  - - 58c2c613-7ac9-4520-a1a1-79d5f5a5cec4
    - 84d4fee8-95d9-44b8-a2f7-2281bb49528f
    - 4085aadc-cdba-4ddb-aab7-dbb46def383f
    - e1f32f4e-5224-489e-a7ba-ee6db111ce53
    - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
midpoint: 4085aadc-cdba-4ddb-aab7-dbb46def383f
```

In `pull_requests`, the entry `"#B"` gains its last line:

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

Can this job run at the same time as the other four? I cannot see their files, and the plan says that the search "will forgive mistakes", so one of them may also change `src/tools/search.ts`. If one does, put this in the new file in place of `edges: []`:

```yaml
edges:
  - kind: conflict
    plan: <the id of that job>
    result: both change `src/tools/search.ts`
```
