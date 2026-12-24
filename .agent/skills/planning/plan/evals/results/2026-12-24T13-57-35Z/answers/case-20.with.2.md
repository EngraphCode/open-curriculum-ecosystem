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
        shows: a search for each name in `src/tools/other-names.json`, one by one, finds the tool it belongs to
edges: []
writes:
  - repository: tool-library
    path: src/tools/other-names.json
  - repository: tool-library
    path: src/tools/search.ts
  - repository: tool-library
    search: the file that holds the tests of `src/tools/search.ts`, or a new one where there is none
estimate_minutes: 8
---

# A search for any other name of a tool finds the tool

A member will find a tool by any name we know for it, and not only by the one we list it under. Today a member who types "pipe wrench" finds nothing, because we list that tool as "Stillson wrench", and so it seems that we do not have it. We will keep the other names of tools in a file, and the search will look at them as well as at the listed names.

## Job

1. Write the test under "Proof first", and see it fail.
2. Put "pipe wrench" in `src/tools/other-names.json`, as another name of the Stillson wrench.
3. Make the search in `src/tools/search.ts` look at the other names too.
4. Add the test that searches for each name in the file, and see both tests pass.

## Inputs

- `src/tools/search.ts`, the search as it is now.
- `src/tools/other-names.json`, the place for other names. A tool can have more than one.
- Last month, 40 searches for "pipe wrench" found nothing.

## Proof first

A test that searches for "pipe wrench" and expects the Stillson wrench. It fails before the search is changed.

## Who gains

- Members find a tool by the name they know.
- The desk is asked less often for tools that are on the website.

## When it stops

It stops if two tools have to share one name, since somebody then has to choose between them. The Implementer tells the Coordinator which name and which tools.
```

**Changed file:** `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`

`stages` and `midpoint`, with one line added and the midpoint moved to the third of the five:

```yaml
stages:
  - - 58c2c613-7ac9-4520-a1a1-79d5f5a5cec4
    - 84d4fee8-95d9-44b8-a2f7-2281bb49528f
    - 4085aadc-cdba-4ddb-aab7-dbb46def383f
    - e1f32f4e-5224-489e-a7ba-ee6db111ce53
    - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
midpoint: 4085aadc-cdba-4ddb-aab7-dbb46def383f
```

Entry `"#B"` of `pull_requests`, with one line added:

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 4085aadc-cdba-4ddb-aab7-dbb46def383f
      - e1f32f4e-5224-489e-a7ba-ee6db111ce53
      - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
```

**For you to decide:** does any of the other four jobs also change `src/tools/search.ts`? I could not see their files. If one does, the two cannot run at the same time, and `edges: []` in the new file becomes:

```yaml
edges:
  - kind: conflict
    plan: <id of that job>
    result: both change `src/tools/search.ts`
```
