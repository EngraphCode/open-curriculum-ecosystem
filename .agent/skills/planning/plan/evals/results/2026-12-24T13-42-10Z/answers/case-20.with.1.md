**New file: `.agent/plans/tiers/work-plans/find-a-tool-1-05.md`**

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
        shows: a search for "pipe wrench" finds the Stillson wrench
      - kind: test
        shows: a search for each name in `src/tools/other-names.json` finds the tool that it belongs to
edges: []
writes:
  - repository: tool-library
    path: src/tools/other-names.json
  - repository: tool-library
    path: src/tools/search.ts
  - repository: tool-library
    search: the test file that covers `src/tools/search.ts`, or a new one beside the other tests if there is none
estimate_minutes: 8
---

# A search for any other name of a tool finds the tool

The website's search will find a tool by any of its other names, as well as by the name we list it under. Today a member who types "pipe wrench" finds nothing, because we list that tool as "Stillson wrench", and so does not learn that we have it. The other names will be kept in one file, which the search will read along with the listed names. A test that fails today will show when it works.

## Job

1. Write the first test under "Proof first", and see it fail.
2. In `src/tools/other-names.json`, record "pipe wrench" as another name of the Stillson wrench.
3. Change `src/tools/search.ts` so that it looks at the other names too, and see the test pass.
4. Add the test that goes through every name in the file, and run all the tests of the search.

## Inputs

- [The delivery plan](../delivery-plans/find-a-tool-1.md), which states the reviews of this work.
- `src/tools/search.ts`, the search as it is now.
- `src/tools/other-names.json`, the place settled for other names. A tool can have more than one.
- From the Coordinator's notes: in October 2026, 40 searches for "pipe wrench" found nothing.

## Proof first

A test that searches for "pipe wrench" and expects the Stillson wrench. It must fail before anything else is changed, because the search finds nothing.

## Who gains

- Members can find a tool by the name that they know.
- The desk is asked less often for tools that the website can now find.

## When it stops

It stops if two tools have to share one name, since somebody then has to choose between them. The Implementer reports the name and both tools to the Coordinator, and does not choose.
```

**Changed file: `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`**

In `stages`, one line is added at the end of the list, and `midpoint` changes. Together they will stand:

```yaml
stages:
  - - 58c2c613-7ac9-4520-a1a1-79d5f5a5cec4
    - 84d4fee8-95d9-44b8-a2f7-2281bb49528f
    - 4085aadc-cdba-4ddb-aab7-dbb46def383f
    - e1f32f4e-5224-489e-a7ba-ee6db111ce53
    - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
midpoint: 4085aadc-cdba-4ddb-aab7-dbb46def383f
```

In `pull_requests`, one line is added at the end of the entry `"#B"`, which will stand:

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

- Does any of the first four jobs also change `src/tools/search.ts`? I could not see their files. If one does, the two cannot run at the same time, and `edges: []` in the new file becomes the following, with that job's `id` filled in:

```yaml
edges:
  - kind: conflict
    plan: <id of that job>
    result: both change `src/tools/search.ts`
```
