**New file:** `.agent/plans/tiers/work-plans/find-a-tool-1-05.md`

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
    text: A search for any other name of a tool, as listed in `src/tools/other-names.json`, finds that tool.
    proofs:
      - kind: test
        shows: a search for "pipe wrench" finds the Stillson wrench, and a search for each other name in the file finds the tool that has it
edges: []
writes:
  - repository: tool-library
    path: src/tools/other-names.json
  - repository: tool-library
    path: src/tools/search.ts
  - repository: tool-library
    search: the test file that covers `src/tools/search.ts`
estimate_minutes: 8
---

# A search for another name of a tool finds the tool

A tool will be found by its other names as well as by the name we list it under. Members now type "pipe wrench" and find nothing, because we list that tool as "Stillson wrench"; 40 searches ended like that in October 2026. The other names will be kept in one file, and the search will look at them too.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/tools/other-names.json`, give the Stillson wrench the other name "pipe wrench".
3. Change `src/tools/search.ts` so that it compares what was typed with each tool's other names, as well as with its listed name.
4. Extend the test to search for every other name in the file, and see it pass with the tests that were there before.

## Inputs

- `src/tools/search.ts`, the search as it is now.
- `src/tools/other-names.json`, the one place for other names. Make it if it is not there.
- [The delivery plan](../delivery-plans/find-a-tool-1.md), which states the review that this work gets.

## Proof first

A test that searches for "pipe wrench" and expects the Stillson wrench. It fails before the change, because the search finds nothing.

## Who gains

- Members find a tool by whichever of its listed names they know.
- The desk is asked less often for tools that the website has.

## When it stops

It stops if two tools have to share one name, since somebody then has to choose which tool the name finds. The Implementer does not choose, and tells the Coordinator which name and which tools.
```

**Changed file:** `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`

In `stages`, one line is added at the end of the list:

```yaml
    - e1f32f4e-5224-489e-a7ba-ee6db111ce53
    - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
```

The `midpoint` becomes the third of the five:

```yaml
midpoint: 4085aadc-cdba-4ddb-aab7-dbb46def383f
```

In `pull_requests`, under `"#B"`, one line is added at the end of `work_plans`:

```yaml
      - e1f32f4e-5224-489e-a7ba-ee6db111ce53
      - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
```

**For you to decide:** does any of the other four jobs, if still open, also change `src/tools/search.ts` or its test? I could not see their files. If one does, the two must not run at the same time, and `edges: []` in the new file becomes this, with that job's id:

```yaml
edges:
  - kind: conflict
    plan: <id of that job>
    result: both change `src/tools/search.ts` or its test
```
