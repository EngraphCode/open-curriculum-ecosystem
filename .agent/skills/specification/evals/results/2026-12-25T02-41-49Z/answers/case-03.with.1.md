# PIPE-LC-R4 (proposed)

**The main consequence:** R3's O2 makes a row final once published. A 30-day correction window therefore means either waiting 30 days to publish or giving up finality. The change request didn't withdraw O2, so R4 keeps it and publishes later. Each day's row now appears about 31 days after the day, up from about 8. **The data platform lead needs to confirm this**; the alternative is below.

## Specification

**Identity:** PIPE-LC, revision 4. Supersedes R3 on adoption; R3 is retained.
**Status:** proposed, not yet adopted or evidenced.
**Subject:** the nightly job that publishes a table of lesson counts per subject per day.
**Authority:** the data platform lead.

**Consumers**
- **Reporting dashboard:** reads the latest table each morning. Its newest day will be about 31 days old.
- **Finance export:** copies each day's row once, the morning after that row is published.

**Terms**
- **D:** the calendar day of the source event.
- **Correction window for D:** closes at the end of calendar day D+30.

**Obligations**

| ID | Obligation | Status against R3 |
|---|---|---|
| O1 | The table has one row per (day, subject), with columns `day`, `subject`, `lesson_count`. | Unchanged |
| O2 | A row is final once published. The job must not alter or remove it. | Meaning unchanged |
| O3 | A correction arriving on or before D+30 is applied to D before D's rows are published. | Changed from 7 days |
| O4 | A correction arriving after D+30 is discarded and counted in the discard log. | Threshold changed |
| O5 | D's rows are published by the first nightly run after D+30 ends, and never earlier. | New: makes explicit what O2 and O3 imply |
| O6 | If that run fails, the next successful run publishes D. The window does not extend, so later arrivals still fall under O4. | New: proposed failure behaviour |
| O7 | The data needed to compute D, including its corrections, is kept until D is published. | New: the longer wait requires it |

**Example:** for lessons on 1 March:
- A correction arriving on 31 March is applied.
- The rows are published by the run after 31 March ends, and finance copies them on the morning of 1 April.
- A correction arriving on 1 April is discarded and counted.
- Under R3, the rows would have been published after 8 March ended.

**Not to be relied on:** a missing recent day means "not yet published", not zero lessons. The table has no provisional rows and no marker for pending days.

**Transition**
- Rows already published under R3 stay final. Corrections to them are discarded and counted, even if they arrive within 30 days.
- After cutover, **no new day appears for 23 nights** while the longer window fills. Both consumers need notice.
- Rolling back to R3 would make the held days older than 7 days publishable at once, and finance would need to handle that batch.

**Evidence required**

| Claim | Evidence | Current state |
|---|---|---|
| O1 | Existing fixtures, rerun on R4 | R3 evidence only |
| O3, O4 | Corrections at D+7, D+8, D+30 and D+31, with independently calculated expected counts | Missing |
| O2, O5 | No row for D before its window closes; no change after publication | Missing |
| O6, O7 | Failed publishing run, followed by recovery | Missing |
| Transition | Cutover simulation covering the 23-night gap | Missing |
| Finance copy | Finance's reconciliation test, rerun with the new timing | Not yet run on R4 |

`pipe-lc-fixtures` covers only days 1 to 10, so as described it can't show the 30-day boundary. It needs extending past day 31.

**Revise again if** the correction window, the finality rule, the schema or either consumer's reading pattern changes.

## Decisions needed

1. **Is a delay of about 31 days acceptable?** This blocks adoption. If not, the alternative is to publish early and restate rows for 30 days:
   - O2 would become "final after D+30".
   - Finance's single copy could then be wrong, so it would have to copy after D+30 or re-copy.
   - The dashboard would stay fresh, but its past figures could change. With the schema fixed, readers would need the D+30 rule to know which rows are provisional.

   I recommend this alternative only if the dashboard needs recent data and finance agrees to change.
2. **What should happen to corrections for rows already published at cutover?** R4 keeps those rows final. Applying the corrections instead would need a one-off exception to O2 and a fresh finance copy. This blocks cutover.
3. **How does finance choose which row to copy?** R3's "the morning after" is ambiguous. I read it as after publication, because a row held for 7 days can't exist the morning after the day itself. If the export uses a fixed date offset, it will break. This blocks cutover.
4. **Which clock defines a day?** R3 gives no time zone and doesn't say whether "within N days" means calendar days or elapsed hours. I chose calendar days; the time zone must be set before the boundary tests are written.
5. **What if a correction moves an event to a different day?** R3 doesn't cover this, and the destination day may already be final. Such corrections shouldn't be relied on until this is settled.
