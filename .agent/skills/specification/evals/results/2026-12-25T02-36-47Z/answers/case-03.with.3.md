# PIPE-LC-R4 (proposed)

**The new 30-day window conflicts with O2 (a row is final once published).** One of these has to give:

- **Option A, hold:** publish each row only after its 30 days have passed. Rows stay final, but arrive about 23 days later than under R3.
- **Option B, republish:** publish on the R3 timing and revise the row until day 30. Rows stay prompt, but are no longer final. Finance copies each row once, so it would silently keep outdated counts.

I drafted R4 on A because it keeps the meaning of a published row and cannot leave finance with a wrong count. **The data platform lead must choose.** B is the better choice if the dashboard or finance cannot wait 30 days, but finance must first agree to re-copy.

## Specification

**Status:** proposed, for discussion only. It is not adopted, built or tested. R3 stays in force until the data platform lead adopts R4.

**Subject:** the nightly job that publishes a table of lesson counts per subject per day.

**Consumers:**
- The reporting dashboard reads the latest table each morning.
- The finance export copies each day's row once, the morning after. R4 reads this as the morning after *publication* (see U2).

**Terms**
- *Event day (D):* the day the source event happened.
- *Correction age:* the time from the source event to the correction's arrival at the pipeline, not to its processing.
- *Window:* correction age of 30 days or less. A day's window closes when no event on that day can still receive an in-window correction, which is the end of D+30.

**Obligations**

| ID | R4 obligation | Against R3 |
|---|---|---|
| O1 | The table has one row per (day, subject), with columns day, subject, lesson_count. | Kept |
| O2 | A row is final once published. The job never changes or withdraws it. | Kept |
| O3 | A correction arriving within 30 days of its event is applied to the **event's day**, before that day's row is published. | Changed: 7 to 30 days |
| O4 | A correction arriving later than 30 days is discarded and counted in the discard log. | Threshold changed |
| O5 | A day's rows are not published before its window closes. They are due in the first nightly run after that. | New: makes explicit what O2 and O3 imply |
| O6 | If in-window corrections cannot all be applied, that day's rows are withheld until they can be. | New: failure case of O2 and O3 |

**What consumers may not rely on:** a row for any day whose window is still open. A missing recent day means "not yet final", not "zero lessons".

**Example:** an event on 1 March is corrected on 25 March. R3 discards and counts the correction. R4 applies it to 1 March, whose rows are published in the first run after 31 March ends.

## Effect on consumers

- **Dashboard:** its newest day will be about 30 days old, up from about 7. The table's shape gives no sign of this.
- **Finance:** copying once remains safe, but each copy happens about 23 days later. Whether that suits its reporting deadlines is unknown.

## Moving from R3 to R4

1. Before cutover, both consumers are told about the delay and confirm whether they can accept it.
2. At cutover, **no new days are published for about 23 days**, while the longer window fills.
3. Rows already published under R3 stay final. Late corrections to them are discarded and counted, as a **proposed exception** to the new rule (see U3).
4. Rolling back to R3 restores the 7-day timing. Rows published under R4 remain final.

## Evidence

No test results were supplied for either revision.

| Evidence | Standing for R4 |
|---|---|
| `pipe-lc-fixtures` (days 1 to 10, corrections on days 3 and 8) | Not sufficient as described: no stated case exercises the 30-day limit. Any expected result based on the 7-day cutoff or timing must be revised. |
| Finance reconciliation test | Must be rerun against R4. What it compares is not stated, so it may not detect a wrong count. |

**Cases to add (none written or run):**
- Corrections aged 7, 8, 29 and 30 days, exactly at the limit, and just beyond it.
- No row visible before the window closes, and rows present after the next run.
- A published row unchanged by a later correction, with the discard counted.
- A failed run that withholds the row, then recovers.
- The cutover, including days already published under R3.

## Open questions

| ID | Question | Who settles it | Blocks |
|---|---|---|---|
| U1 | Option A or B? Can both consumers accept the delay? | Data platform lead, with input from the consumers' owners (not named) | Adoption |
| U2 | Does finance's "morning after" mean after publication or after the event day? If the latter, it already conflicts with R3's 7-day window. | Finance export owner (not named) | Adoption |
| U3 | Must the 30-day rule also cover rows already published under R3? If so, O2 needs a one-time exception and finance must re-copy. Corrections already discarded may be unrecoverable, since R3 only requires them to be counted. | Data platform lead | Cutover |
| U4 | Which time zone defines a day? Is "exactly 30 days" in the window? R4 assumes it is. | Data platform lead | Boundary tests |

## If the lead chooses B

Replace these obligations, keeping O1 and O4:

- **O2:** a row may change until its window closes, and is final after that.
- **O3:** a correction arriving within 30 days is applied to the event's day. If the row is already published, it is replaced in the next nightly run.
- **O5:** a day's rows are first published on the R3 timing.
- **O6:** if a replacement fails, the previous row stays in place and the replacement is retried.

Finance must then either copy only after the window closes or re-copy changed rows. The unchanged schema cannot mark a row as provisional, so consumers must work that out from the day's age.

**Next step:** the lead settles U1, starting by asking both consumers whether a 30-day delay is acceptable. Any change to the window, consumers, or finality rule reopens this revision.
