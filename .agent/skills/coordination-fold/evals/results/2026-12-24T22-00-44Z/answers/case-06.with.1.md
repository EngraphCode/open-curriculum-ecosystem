I've written this from the files in the folder. It doesn't include the field notes, the two thread records or the diff, so the description says only what those files are for.

```markdown
The shared records of 21 to 23 December, with the next steps as they stand on 24 December. Whoever starts next can read on `main` where the work stands and what to take up. Only files under `memory/` change.

Branch cut 2026-12-21 at 09:05 UTC.

moved for teachers: the holiday opening hours are on the site, a search for "St" or "Saint" now finds the same museums, and four wrong addresses are mended. All of this is already on the site; this pull request only records it. / moved for the Practice: opening hours and search each have a thread record, so either can be picked up without asking who did the work.

## What changed

- `memory/continuity.md`: where opening hours, search and addresses stand, and the next steps. The one to pick up first is the 19 museums that open by appointment only, which the hours table has no form for yet. The old search index is to be taken away on 2027-01-06.
- `memory/threads/opening-hours.md` and `memory/threads/search.md`: new, one record for each of the two larger pieces of work.
- `memory/field-notes.md`: the notes of 21, 22 and 23 December.
- `memory/sessions.md`: who worked on what on those three days.

## Scope

- In scope: whether these records are true, and whether someone new could start from them.
- Not in scope: the site and the data. The search index and the address corrections were merged from their own branches. A form for appointment-only museums and the removal of the old index are later work.
- Class: records. They are next checked at the merge.
- What gets mended here: a statement that would mislead someone working from these records, or that would change what gets built. Any other finding gets a reply with the reason, or is noted where that work is kept.
- Settlement-push budget — 2: mends go up together, in at most two pushes.

Sign-off class: A, no production effect, because no page, search code or museum data changes.

## Where to look

Please read `memory/continuity.md` most closely, since the next person starts there. Check the 2027-01-06 date and the count of 19 museums in particular.

## Evidence

All checks passed on the last push, on 24 December. `main` has been merged into the branch, which has every commit now on `main`.
```

Before you paste it:

- **Title:** it says "21 to 24 December", but the sessions and commit messages stop at the 23rd. Only the next-steps block is dated the 24th. "Records of 21 to 23 December" would be more exact.
- **Push budget:** two is the fold procedure's default, not something your records state. If you change the number, keep the form `budget — N`, because the review cost gate reads it.
- **Template:** I found no pull request template in this folder. If the repository has one, move these sections under its headings.
- **Review:** nothing here shows that anyone has reviewed the pull request, so the description doesn't mention a review. The merge tool will ask for one, or for your reason for having none.
