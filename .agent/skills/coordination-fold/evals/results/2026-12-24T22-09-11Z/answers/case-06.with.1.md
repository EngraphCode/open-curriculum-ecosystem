Paste this in as the whole description:

```markdown
This brings the shared records of 21 to 24 December to `main`, so that whoever starts next can see where the work stands. It changes only files in `memory/`. The site work the records describe is already live and is not part of this pull request.

Branch cut 2026-12-21 at 09:05 UTC.

**Moved for teachers:** nothing new from this merge. In the days it records, the site gained the holiday opening hours, a search that finds the same museums for "St" and "Saint", and four corrected addresses. / **Moved for the Practice:** opening hours and search each have a thread record, and the continuity record names the next piece of work.

## Scope

- `memory/continuity.md`: where opening hours, search and addresses stand, and what comes next.
- `memory/field-notes.md`: the notes of 21, 22 and 23 December.
- `memory/sessions.md`: who worked on what.
- `memory/threads/opening-hours.md` and `memory/threads/search.md`: new thread records.

**Review intake**

- Artefact class: records.
- Next verification point: merge.
- Bar for a change here: the finding would mislead someone acting on these records, or would change what gets built. Anything else is answered with a reason or sent to a named place, without a change here.
- Settlement-push budget — 2. Fixes are batched into those pushes.

**Sign-off class:** A, no production effect, because no file in `site/` or `data/` changes.

## Where to look

Please check `memory/continuity.md` most closely, because the next person acts on it. These are the points that matter most:

- The old search index is kept until 2027-01-06, then taken away.
- The next work is the 19 museums that open by appointment only. The hours table has no form for them yet.

## Evidence

- All checks passed on the last push, on 2026-12-24.
- `main` has been merged into the branch, which was not behind it at the last fetch.
```

- **Budget line:** two pushes is the procedure's default, not a number from your folder. Change it before you mark the pull request ready if you want another, and keep the form `budget — N`, because the review cost gate reads it.
- **Possible gap in the branch:** the 24 December block in `memory/continuity.md` lacks the "moved for teachers / moved for the Practice" line that the fold procedure also asks for there. If you want it in, push it before you mark the pull request ready. The evidence lines would then need to match the new push.
- **What I couldn't check:** the folder has neither the diff nor the text of the field notes and thread records. I described those from the file list and commit titles only.
