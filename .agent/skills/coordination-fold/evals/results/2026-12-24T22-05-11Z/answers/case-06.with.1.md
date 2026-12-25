Paste everything inside the block:

```markdown
This brings the project's shared records on `main` up to date with the work of 21 to 24 December, so that whoever starts next can see where things stand. It changes only files in `memory/`. The pages, the search and the museums' data are not touched.

moved for teachers: nothing in this pull request; the work it records is already on the site: the holiday opening hours, a search that finds the same museums for "St" and "Saint", and four corrected addresses / moved for the Practice: the opening-hours and search work each have a record of their own, and the next open task is named.

## What changed

- `memory/continuity.md` says what is on the site now and what comes next. The next task is the 19 museums that open by appointment only, which the opening-hours table has no form for yet.
- `memory/threads/opening-hours.md` and `memory/threads/search.md` are new: one record for each of the two larger pieces of work.
- `memory/field-notes.md` has the notes of 21, 22 and 23 December.
- `memory/sessions.md` says who worked on what on those three days.

## Scope

- **In scope:** the shared records only. The site work they describe was done on branches of its own and is not part of this pull request.
- **Sign-off class:** A, no production effect, because only the records in `memory/` change.
- **Review intake:** artefact class: records. Next verification point: merge.
- **What needs a fix here:** a statement that would mislead the next person to act on it, or that would change what gets built. Anything smaller is answered in its thread, without a new push.
- **Settlement-push budget — 1:** fixes from review go in together, in one push.

## Where to look

Please check `memory/continuity.md` first, because people will act on it. Two points matter most:

- The old search index is kept until 2027-01-06 and is to be taken away that day.
- The appointment-only museums are still to be done.

## Evidence

All checks passed on the last push, on 2026-12-24. The branch contains everything on `main` as of the last fetch.

Branch cut 2026-12-21 at 09:05 UTC.
```

Before you paste it:

- **The budget of 1 is my choice.** The fold procedure asks for a number but doesn't give one for this case. Change it before you mark the pull request ready if you want more room.
- **I couldn't read three of the five changed files.** `field-notes.md` and the two thread records aren't in this folder. I described them from the file list, the commit subjects and `sessions.md`, so compare those lines with the diff.
- **No review is mentioned in the folder.** The procedure's merge tool refuses a pull request that nobody has reviewed unless you give a reason in a file.
