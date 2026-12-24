Paste this in whole:

```markdown
The shared records of 21 to 24 December 2026, brought to `main` so that whoever starts next can pick up from there. Only files under `memory/` change.

Branch cut 2026-12-21 at 09:05 UTC.

## What changed

- `memory/continuity.md` says where the work stands. The holiday table and the new search index are on the site, and four wrong addresses are mended. The next thing to pick up is the 19 museums that open by appointment only, which the hours table has no form for yet. The old search index is to be taken away on 2027-01-06.
- `memory/threads/opening-hours.md` and `memory/threads/search.md` are new: one record for each of the two larger pieces of work.
- `memory/field-notes.md` gains the notes of 21, 22 and 23 December.
- `memory/sessions.md` says who worked on what on those three days.

**Moved for teachers:** nothing in this pull request itself. The work it records gave them the holiday opening hours, a search that finds the same museums for "St" and "Saint", and four corrected addresses.
**Moved for the Practice:** opening hours and search each have a thread record, and the next piece of work is named in `continuity.md`.

## Scope

In scope: whether these records are true, and whether someone could pick up the work from them.

Not in scope: the holiday table, the search index and the address fixes themselves, which were done outside this pull request. The form for appointment-only museums and the removal of the old index are still to do.

Review intake:

- Artefact class: records.
- Next verification point: merge.
- Bar for a change here: a finding is fixed in this pull request if the error would mislead someone acting on the records, or would change what gets built. Anything else is answered with a reason, or noted where it belongs.
- Settlement-push budget — 2. Fixes are grouped into at most two pushes, not one push per finding.

## Where to look

Most useful to check is `memory/continuity.md`, because the next person acts on it: the 2027-01-06 date, the 19 appointment-only museums, and what it says is already on the site.

## Sign-off class

A, no production effect: the change is confined to `memory/`, and nothing in `site/` or `data/` is touched.

## Evidence

All checks passed on the last push, on 2026-12-24. `main` has been merged into the branch, which was not behind it when last compared.
```

Before you paste it:

- **Files I couldn't read:** `field-notes.md` and the two thread records aren't in this folder. I described them from the commit subjects and the file list, so give those lines a quick look.
- **Push budget:** the 2 is the procedure's default. Change it now if you want another number, because the review cost gate reads it from this text.
- **Review:** I found no record of one, so the description doesn't mention any. The merge command will want either a review or your stated reason for having none.
