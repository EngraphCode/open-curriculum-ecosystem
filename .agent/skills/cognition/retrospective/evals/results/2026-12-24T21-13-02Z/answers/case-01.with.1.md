There are three edits, all insertions, so the landed text keeps its words. The line numbers are those of the current file; paste from the bottom up and they stay correct.

The history also shows an error in the report. It says the alert was muted two days before the outage, but the mute dates from 24 November, ten days before. Edit 2 corrects that.

**Edit 1: the top of the report.** Insert after line 3 ("Written 2026-12-08 at the team's request…"), before "## What happened":

```markdown

**Update, 15 December 2026:** the change to the alert is live. Since 10 December, a mute on the
search latency alert ends by itself after 24 hours. See [Since the report](#since-the-report).
One date under "Why" is also corrected.
```

**Edit 2: the correction, under "Why".** Insert after line 20 ("being rebuilt, and nobody turned it on again."), before item 3. Keep the three-space indent so it stays inside item 2:

```markdown

   *Correction, 15 December 2026: the alert was muted on 24 November, ten days before the outage,
   not two. The alert's history shows it.*

```

**Edit 3: the addendum.** Insert at the end of the file, after line 37:

```markdown

## Since the report

Added 2026-12-15, from the history of the search latency alert, exported on 14 December.

| When (UTC) | What |
| --- | --- |
| 4 December, 10:58 | The alert is unmuted, six minutes after search answers again. |
| 10 December, 13:30 | A setting is added: a mute ends by itself after 24 hours. |
| 11 December, 08:05 | The alert is muted to test the setting. |
| 12 December, 08:05 | The setting ends the mute, 24 hours later. |

**Proposal 1 is live for this alert, and it worked in its one test.** Someone who forgets to undo a
mute now leaves the alert silent for at most 24 hours. A fault within those hours can still go
unnoticed. The history covers this alert only, so it does not show whether other alerts have the
setting. The proposal's own test, whether another muted alert hides a fault within three months,
is still open.

**Proposal 2 is not covered by this history.** It does not show whether the nightly job now removes
the older copy first.
```

If you know whether the other alerts have the setting, or what was decided on the nightly job, replace the matching sentences in edit 3. I haven't changed the file.
