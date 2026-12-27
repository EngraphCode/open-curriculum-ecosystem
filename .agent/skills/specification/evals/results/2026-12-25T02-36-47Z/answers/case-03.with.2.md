# PIPE-LC-R4: lesson counts per subject per day

**Standing:** proposed draft, for discussion only. The data platform lead may adopt it. R3 stays in force and on file until then. No files were consulted, and nothing has been built or run.

## The decision this change forces

The schema is unchanged, but R3's promises no longer fit together. A row cannot be final when published (O2), include 30 days of corrections, and still appear as early as it does now.

| | A. Hold (drafted below) | B. Publish, then restate |
|---|---|---|
| Row for day D is published | After D+30 | After D+7, as in R3 |
| O2, "final once published" | Kept | Retired: a row may change until D+30 |
| Dashboard | Loses the newest 23 days it has under R3 | Keeps its freshness, but recent figures may change |
| Finance export | Copies final rows, 23 days later | Its single copy can go stale, so it must re-copy or copy after D+30 |
| Needs agreement to | The delay | A new finance duty, and changing figures with no column to mark them |

**I recommend A.** It keeps the meaning of a published row, and finance's copy-once method stays safe. Choose B if either consumer cannot accept the delay. B needs finance's agreement first.

## Specification (option A)

**Subject:** the nightly job that publishes a table of lesson counts per subject per day.

**Consumers:**
- The reporting dashboard reads the latest table each morning.
- The finance export copies each day's row once, on the morning after *publication*. R3 says only "the morning after" (see U2).

**Terms**
- **D:** the day of the source event, not the day a correction arrives.
- **Arrival:** when the pipeline receives the correction.
- **In window:** arrival on or before the end of D+30. The inclusive boundary is proposed.

**Obligations**

| | Obligation | Against R3 |
|---|---|---|
| O1 | The table has one row per (day, subject), with columns `day`, `subject`, `lesson_count`. | Kept |
| O2 | A row is final once published. | Kept |
| O3 | Every in-window correction is applied to D before D's rows are published. | Changed: 7 days to 30 |
| O4 | Corrections arriving after the window are discarded and counted in the discard log. | Kept; now starts after D+30 |
| O5 | D's rows are published by the first successful nightly run after D+30 ends, and never earlier. | New: makes explicit the timing O3 implies |
| O6 | If that run fails, D stays unpublished until a later run succeeds. The delay does not extend the correction window. | New, proposed |

**Consumers may not rely on:** a row existing for any day still in its window. A missing recent day means "not yet published", not zero lessons.

**Needed from others:** source events and corrections must remain available to the job until D is published. Whether current retention allows this is unknown.

## Moving from R3

1. **Before cutover:** tell both consumers about the delay and get their answers.
2. **At cutover:** no new days appear for about 23 days, while the window extends from 7 to 30. The dashboard and finance must expect this gap.
3. **Rows already published under R3:** some will still be under 30 days old, so O2 (final) conflicts with the new requirement to apply corrections. *Proposed:* they stay final, and later corrections are discarded and counted. The alternative is a one-off restatement, with finance re-copying those rows. The lead must choose (U3).
4. **Way back:** returning to R3 releases the held days that are past D+7. Rows published under R4 stay final.
5. **First R4 publication:** the pipeline team checks the rows against source events and corrections, and finance runs its reconciliation. No individual is named for either check.

## Evidence

| Evidence | What stands today |
|---|---|
| `pipe-lc-fixtures` (days 1 to 10, corrections on days 3 and 8) | Belongs to R3; not run for R4. The description does not give the corrections' delays, so coverage of the new window is not established. |
| Finance's reconciliation test | Not run for R4. Finance must confirm it tolerates the delay and the cutover gap. |

**Cases to add,** with expected results taken from this specification, not from the job's output:
- Corrections arriving at D+7, D+8 and D+30 are applied.
- A correction arriving at D+31 is discarded and counted once.
- D is absent through D+30, then published and unchanged by later runs.
- A failed run on the due night is followed by a successful one, with a correction arriving in between: it is discarded.
- Cutover, with rows already published under R3.

To publish all ten fixture days, the simulated clock must run past the end of day 40.

## Open points

| | Unknown | Blocks | Held by |
|---|---|---|---|
| U1 | Option A or B; can both consumers accept the delay? | Adoption | Data platform lead, with both consumers |
| U2 | Does finance's "morning after" mean after publication or after the event day? If the latter, it already conflicts with R3's O3, and the real R3 publication time needs checking. | Adoption | Finance export owner (not named) |
| U3 | Treatment of rows already published under R3 | Cutover | Data platform lead |
| U4 | Are source events and corrections kept long enough? | Build | Nobody named |
| U5 | Which time zone ends a day? | Boundary tests | Data platform lead |
| U6 | What if a correction moves an event to another day, or several corrections hit one event? R3 is silent. | Tests of those cases only | Data platform lead |

**Reopen R4 if** the correction window, a consumer's reading pattern, the source's retention or the deciding authority changes.

**Next step:** the lead settles U1 after hearing from both consumers. If B is chosen, O2, O3, O5, O6, the migration and the tests must be redrafted before adoption.
