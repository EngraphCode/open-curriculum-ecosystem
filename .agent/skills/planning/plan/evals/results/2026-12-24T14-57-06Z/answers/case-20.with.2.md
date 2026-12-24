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
        shows: A search for "pipe wrench" finds the Stillson wrench.
      - kind: test
        shows: A search for each name in `src/tools/other-names.json` finds the tool that the name belongs to.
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

A member who searches for a tool by another of its names will find it. Today a member who types "pipe wrench" finds nothing, because the library lists that tool as "Stillson wrench", so it seems not to be there. The other names of each tool will be kept in one file, and the search will look at them as well as at the name in the list.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/tools/other-names.json`, give the Stillson wrench the other name "pipe wrench".
3. Make the search in `src/tools/search.ts` look at the other names too, until the test passes.
4. Add the test that searches for each name in the file, and see it pass.

## Inputs

- `src/tools/search.ts`: the search as it is now.
- `src/tools/other-names.json`: the place for the other names. A tool can have more than one.
- The name to add: "pipe wrench", for the tool listed as "Stillson wrench".
- The size of the problem: in October 2026, 40 searches found nothing because the member used another name.

## Proof first

A test that searches for "pipe wrench" and expects the Stillson wrench. It fails before the rest of the work begins, because the search finds nothing.

## Who gains

- Members find a tool by whichever of its names they know.
- The desk is asked less for tools that the website can now find.

## When it stops

It stops if two tools have to share one name, since somebody then has to choose. The Implementer does not choose, and tells the Coordinator which tools and which name.
```

**Changed file: `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`**

In `stages`, a new line after `    - e1f32f4e-5224-489e-a7ba-ee6db111ce53`:

```yaml
    - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
```

The `midpoint` line, now the third of five:

```yaml
midpoint: 4085aadc-cdba-4ddb-aab7-dbb46def383f
```

In `pull_requests`, under `"#B"`, a new line at the end of its `work_plans`:

```yaml
      - 60a6140c-9059-4f85-a8ea-7382c48ad5e9
```

**For you to decide**

Does any of the other four jobs also change `src/tools/search.ts` or its tests? I cannot see their files. If one does, the two must not run at the same time: in the new file, replace `edges: []` with an edge of `kind: conflict` that has that job's `id` as `plan` and the shared file as `result`.
