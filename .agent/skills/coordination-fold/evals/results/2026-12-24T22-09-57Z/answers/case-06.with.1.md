The description is below. It comes from the file list, commit log, `continuity.md` and `sessions.md`. `field-notes.md` and the two thread records aren't in this folder, so I describe those only by what the log and session notes say about them.

```markdown
This brings the shared working records of 21 to 24 December to `main`, so that whoever starts next can see where the work stands. It changes only files under `memory/`; the site and its data are not touched. Branch cut 2026-12-21 at 09:05 UTC.

## What the records now say

- **Opening hours:** the holiday table has been on the site since 21 December. This work now has its own record, `memory/threads/opening-hours.md`.
- **Search:** the new index has been on the site since 23 December, and "St" and "Saint" now find the same museums. The old index is kept until 6 January 2027, when it is to be taken away. This work also has its own record, `memory/threads/search.md`.
- **Addresses:** four wrong ones were corrected on 23 December.
- **Next to pick up:** 19 museums open by appointment only, and the opening-hours table has no form for that yet.

`memory/field-notes.md` gains the notes of 21, 22 and 23 December, and `memory/sessions.md` says who worked on what on those days.

Moved for teachers: holiday hours, better search and four corrected addresses, all already on the site before this pull request / moved for the Practice: an up-to-date starting point, and a record each for the opening-hours and search work.

## Scope

In scope: whether these records are accurate, and whether someone could pick up the work from them. Please look hardest at `memory/continuity.md`, which people read first and act on: the 6 January date and the 19 appointment-only museums matter most.

Out of scope: the search, holiday-table and address changes themselves, and how to show appointment-only museums.

Review intake: records-class; next verification point: merge. A finding is fixed here if it would mislead someone using the records before the merge, or would change what gets built. Other findings are answered without a change here. Settlement-push budget — 2.

Sign-off class: A (no production effect), because only working records under `memory/` change.
```

- **Review budget:** two rounds of fixes is your procedure's default, not a number I found in this folder. Change it before you mark the pull request ready if you want another.
- **Missing line in `continuity.md`:** your procedure also asks for the "moved for teachers / moved for the Practice" line in the 24 December entry, and it isn't there. Adding it would take one more commit and push. The description doesn't depend on it.
