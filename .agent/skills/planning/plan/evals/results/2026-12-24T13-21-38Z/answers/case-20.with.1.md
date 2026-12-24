**New file: `.agent/plans/tiers/work-plans/find-a-tool-1-05.md`**

```markdown
---
id: 09815e57-58f8-427c-a163-3f6eb9775d90
type: WorkPlan
title: A search for any other name of a tool finds the tool
number: 5
serves: 301c92ea-daba-4d2f-a20a-bcd4f2a8ae5f
kind: new work
criteria:
  - id: "#c1"
    text: A search for any other name of a tool finds the tool.
    proofs:
      - kind: test
        shows: A search for "pipe wrench" finds the Stillson wrench.
      - kind: test
        shows: A search for each name in `src/tools/other-names.json` finds the tool that has that name.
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

A member who searches for a tool by another of its names will find it. Now a member who types "pipe wrench" finds nothing, because the library lists that tool as "Stillson wrench", and last month 40 searches ended like that. The other names of each tool will be kept in one file, and the search will look at them as well as at the name on the list.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/tools/other-names.json`, give the Stillson wrench the other name "pipe wrench".
3. Change `src/tools/search.ts` so that a search looks at the other names too.
4. Add the test that searches for each name in `src/tools/other-names.json` and expects its tool.
5. Run both tests, and the tests of the search that were there before. All of them pass.

## Inputs

- `src/tools/search.ts`, the search as it is now.
- `src/tools/other-names.json`, the place for other names. A tool can have more than one.
- The tool's name on the list, "Stillson wrench", which stays as it is.

## Proof first

A test that searches for "pipe wrench" and expects the Stillson wrench. It fails before the change, because the search finds nothing.

## Who gains

- Members find a tool by whichever of its names they know.
- The desk is asked less often for tools that the search did not find.

## When it stops

It stops if two tools have to share one name, since somebody then has to choose between them. The Implementer does not choose: they tell the Coordinator which name it is, and which tools.
```

**Changed file: `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`**

`stages` and `midpoint`, now lines 28 to 33, will stand as:

```yaml
stages:
  - - 9e39b5d1-1266-4395-a723-d082d146319e
    - b0b70f96-989f-4c28-a1db-77bbe3c68c08
    - 43fc4b51-bca3-4e41-ab5b-2d32bdfb7c54
    - 652af41f-f867-4848-aeeb-469011c48f91
    - 09815e57-58f8-427c-a163-3f6eb9775d90
midpoint: 43fc4b51-bca3-4e41-ab5b-2d32bdfb7c54
```

The entry `"#B"` in `pull_requests`, now lines 41 to 46, will stand as:

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 43fc4b51-bca3-4e41-ab5b-2d32bdfb7c54
      - 652af41f-f867-4848-aeeb-469011c48f91
      - 09815e57-58f8-427c-a163-3f6eb9775d90
```
