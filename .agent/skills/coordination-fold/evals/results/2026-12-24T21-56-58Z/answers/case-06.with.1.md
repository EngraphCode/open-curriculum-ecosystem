The branch changes only files in `memory/`, so I've described it as a records change with no production effect.

```markdown
The project's shared records for 21 to 24 December 2026, brought to `main` together. Only files in `memory/` change; the site and its data do not.

Branch cut 2026-12-21 at 09:05 UTC.

moved for teachers: nothing in this pull request itself; the work it records is already on the site: the holiday opening hours, a search that finds the same museums for "St" and "Saint", and four corrected addresses / moved for the Practice: opening hours and search each have a thread record, so someone else can pick either up

## What changed

- `memory/continuity.md` says where opening hours, search and addresses stand, and what comes next.
- `memory/threads/opening-hours.md` and `memory/threads/search.md` are new, one for each of the two larger pieces of work.
- `memory/field-notes.md` gains the notes of 21, 22 and 23 December.
- `memory/sessions.md` gains who worked on what on those three days.

## Why it matters

Whoever works here next starts from `continuity.md` on `main`. It carries two things still to do:

- The old search index is kept until 2027-01-06, then taken away.
- 19 museums open by appointment only, and the hours table has no form for that yet. This is the next work to pick up.

## Scope

Records only. The site work they describe was done separately and is not under review here.

- Review intake: records-class; next verification point: merge; budget — 2 settlement pushes.
- Worth a change here: a statement that would mislead someone acting on these records before the merge, or that would change what gets built. Anything smaller gets a reply and no new push.
- Sign-off class: A (no production effect), because only Markdown records in `memory/` change.

## Where to look

Please check `continuity.md` most closely, since the next person acts on it: what it says is on the site, the 2027-01-06 date, and the appointment-only museums.

## Evidence

- All checks passed on the last push, 2026-12-24.
- `main` was merged into the branch in `5f0a9c1`, and on 24 December the branch was not behind `main`.
```

Before you paste it:

- **Not read:** the folder doesn't hold the diff, `field-notes.md` or the two thread records. What I say about those three files comes from the commit subjects, the file list and `sessions.md`.
- **Review budget:** the 2 settlement pushes are the fold procedure's default. Change the number now if you want another, because the review-cost gate reads it from this text.
- **24 December:** the only record I can see for today is the dated block in `continuity.md`. `sessions.md` stops at the 23rd, as do the field-notes commits. The title still holds, but add any session from today before you mark it ready.
- **Continuity block:** the procedure also wants the "moved for teachers / moved for the Practice" line in the 24 December block of `continuity.md`, and it isn't there. Adding it means one more push and another run of the checks.
