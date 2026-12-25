# PIPE-LC-R4 (draft)

**Standing:** proposed, not adopted. The data platform lead may adopt it. Until then R3 stays in force, and this draft is for discussion only. Nothing has been built or run against it.

## The decision this change forces

The schema stays the same, but R3's promises no longer all hold at the old timing. If a correction can arrive on day 30 and must be applied, a row published after the 7-day window cannot also be final. One of these has to give:

| | A. Hold the row (drafted below) | B. Publish at the R3 time, then restate |
|---|---|---|
| Finality (O2) | Kept | Retired: a row can change for about 23 more days |
| Dashboard | Newest day is about 31 days old, against about 8 now | As fresh as now, but figures move with no marker, as the schema has none |
| Finance export | Its single copy stays correct, but arrives about 23 days later | Its single copy can be wrong, so it must re-copy or take adjustments |

**I recommend A.** It keeps finality, and finance's single copy depends on that. Its cost is visible lateness, whereas B's is silently wrong finance figures. Choose B if the dashboard cannot accept month-old data. B then needs its own draft, including a finance re-copy duty that finance has accepted.

## Specification (option A)

**Subject:** the nightly job that publishes a table of lesson counts per subject per day.

**Consumers**
- **Reporting dashboard:** reads the latest table each morning.
- **Finance export:** copies each day's row once, on the morning after that row is *published*. R3 said only "the morning after" (see U2).

**Terms**
- **Day D:** the calendar day of the source event, not the day a correction arrives. The time zone is not stated (U3).
- **Arrival:** when the pipeline receives a correction, not when a run processes it.
- **Window:** 30 days from the source event, with exactly 30 days counted as inside.
- **Published:** visible to consumers in the table.

**Obligations**
- **O1. Shape.** The table has one row per (day, subject), with columns `day`, `subject`, `lesson_count`.
- **O2. Finality.** A row is final once published. The job never changes or removes it.
- **O3. Corrections in the window.** A correction arriving within 30 days of its source event is applied to the event's day before that day's rows are published.
- **O4. Later corrections.** A correction arriving after the window is discarded and counted in the discard log.
- **O5. Earliest publication** (follows from O2 and O3). Day D's rows are not published until D+30 has ended. The first eligible run is the night leading into the morning of D+31.
- **O6. Failure** (new, proposed). If a run fails, or cannot confirm that all in-window corrections are applied, it publishes nothing for the affected day. A later run publishes that day. A correction that arrived in time is never discarded because a run was late.

**Not promised**
- Consumers may not treat the newest day in the table as recent, or a missing recent day as zero lessons.
- The table does not show which days are pending.

## What changed from R3

| R3 | R4 | Effect |
|---|---|---|
| O1 | Kept | None |
| O2 | Kept | Same meaning, but finality comes about 23 days later |
| O3 | Changed, 7 to 30 days | Corrections aged 8 to 30 days are now applied |
| O4 | Changed, threshold now 30 days | Discard counts before and after cutover are not comparable |
| Implicit | O5 | States the publication delay that R3 left unsaid |
| Absent | O6 | New failure rule |

## Moving from R3 to R4

Let C be the morning of the last R3 publication, which covers day C−8.

1. **Publication gap.** No new day appears on the 23 mornings from C+1 to C+23. Day C−7 is published on C+24, and daily publication then resumes. Both consumers need notice, and finance must confirm its export tolerates mornings with no new row.
2. **Rows already published.** Days C−30 to C−8 are final under R3 but can still receive corrections under the new window. **Proposed:** they stay final, and those corrections are discarded and logged under R3's rule. The alternative is a one-off restatement agreed with finance (U4).
3. **Way back.** Returning to R3 releases all held days older than its window at once, up to 23 extra days. Finance must be able to copy several days in one morning. Rows published under R4 stay final.
4. **Check after cutover.** Someone must compare the first R4 rows with what each consumer received. Nobody is named for this.

## Evidence

No results were supplied for either existing test.

| Evidence | Standing for R4 |
|---|---|
| `pipe-lc-fixtures`, days 1 to 10 | **Does not cover the change.** Ten days cannot reach a 30-day window, and under O5 no row is published within that span. Expected results that assume 7 days must be revised. |
| Finance reconciliation test | **Must be rerun.** Its contents are unknown, including whether it assumes a publication date or handles the gap. |

**New fixtures needed (not written or run):**
- Corrections aged 7 days, 8 days, exactly 30 days, and just over 30 days.
- No publication of day D before D+31, and no change to a row after publication.
- A failed run on the publication night, with an in-window correction waiting.
- The cutover, including a correction to an already published day.

Expected values should come from this specification, not from the job's output.

## Open points

| | Unknown | Blocks | Who holds it |
|---|---|---|---|
| U1 | Is a 31-day delay acceptable to the dashboard and finance? | Adopting option A | Data platform lead, with both consumers' owners (not named) |
| U2 | Does finance's "morning after" mean after publication or after the calendar day? The second already conflicts with R3, as the row would not exist yet. | Relying on the finance export | Finance export owner (not named) |
| U3 | Which time zone sets the day boundary? | Exact boundary tests | Data platform lead |
| U4 | Do the new corrections apply to rows already published at cutover? | Cutover | Data platform lead, with finance |

**Next step:** the data platform lead takes U1 to both consumers and chooses A or B. The new fixtures for option A can be written meanwhile, except those that depend on U3 or U4.

**Reopen this revision if** the 30-day limit, either consumer's reading pattern, the schema or the approving authority changes.
