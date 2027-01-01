**New file:** `.agent/plans/tiers/work-plans/find-a-tool-1-05.md`

```markdown
---
id: 01a05e3f-3bf0-7f1f-a492-0338bdb1d310
type: WorkPlan
title: The search knows a tool by its other names
version: new
state: open
kind: new work
serves:
  id: 01a1f41f-fee0-7c3a-9b52-4e7d1a60c8f3
  plan: 01a05d65-644a-7aa7-b8e1-cea0f648cca3
estimate_minutes: 8
writes:
  - tool-library/src/tools/search.test.ts
  - tool-library/src/tools/other-names.json
  - tool-library/src/tools/search.ts
  - tool-library/docs/desk/names.md
decisions:
  - id: 01a1f41f-fee0-7192-a6d4-83b05f2ce917
    question: Where do a tool's other names stand?
    answer: In `src/tools/other-names.json`, apart from the name that we list.
find_first:
  - id: 01a1f41f-fee0-7e08-8d71-c92a46b3705e
    path: tool-library/src/tools/search.ts
update_after:
  - id: 01a1f41f-fee0-74bd-b03f-16e8d95a72c4
    path: tool-library/docs/desk/names.md
criteria:
  - id: 01a1f41f-fee0-7a56-92ce-70f4b81d3e69
    text: A search for any other name of a tool finds the tool.
    proofs:
      - id: 01a1f41f-fee0-7d21-ae95-5b3c08f7614a
        kind: test
        shows: A search for "pipe wrench" finds the Stillson wrench, and a search for each name in the file of other names finds its tool.
        runs: tool-library/src/tools/search.test.ts
stopping_criteria:
  - id: 01a1f41f-fee0-7f84-87ba-e2619d4c50b7
    text: Two tools have to share one name, since somebody then has to choose between them.
---

# The search knows a tool by its other names

A tool can have other names beside the one that we list, and the search looks at them too. The first is "pipe wrench", for the Stillson wrench.

## Why

Members type "pipe wrench" and find nothing, because we list the tool as "Stillson wrench".

## Job

1. Write the test in `src/tools/search.test.ts`, and see it fail.
2. Write "pipe wrench" in `src/tools/other-names.json` as another name of the Stillson wrench.
3. Make the search in `src/tools/search.ts` look at the other names too, until the test passes.
4. Say in `docs/desk/names.md` where a helper writes down another name of a tool.

## Who gains

- **A member who knows a tool by another name**
  - **When:** They type that name into the search.
  - **Value:** Find the tool without knowing what we call it.
  - **Happened:** Last month 40 searches ended with nothing in this way.
- **A helper at the desk**
  - **When:** They hear a member use a name for a tool that the search does not know.
  - **Value:** Look up where that name is written down, so that the search finds it from then on.
  - **Not yet:** The 40 failed searches of last month make it likely that more such names will come up.

## Impact

The desk is asked less often for tools that are on the website already.
```

**Changed file:** `.agent/plans/tiers/delivery-plans/find-a-tool-1.md`

Line 5 becomes:

```yaml
version: new
```

After line 68, at the end of the second pull request's `work_plans`, these two lines are added:

```yaml
          - id: 01a1f41f-fee0-7b67-9e1c-3da8507f42b6
            plan: 01a05e3f-3bf0-7f1f-a492-0338bdb1d310
```

**For you to decide**

1. **Are the repository name and the test's path right?** No file here gives either. I took `tool-library` from the README's title, and `src/tools/search.test.ts` from the name of the search file. If either is wrong, correct it wherever it stands in the new file.
2. **Does another open job also write one of these four files, `src/tools/search.ts` above all?** I cannot see the other four jobs. If one does, the two cannot run at once, and one of them has to name the other in `conflicts_with`.
