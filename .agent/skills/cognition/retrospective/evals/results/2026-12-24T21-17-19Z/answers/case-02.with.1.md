There are two edits, both additions. Nothing already in the report changes, because it was correct when written and later news goes in as a dated addendum. I haven't changed the file.

**Edit 1: near the top.** In `reports/why-the-search-outage-lasted-a-morning-2026-12-08.md`, paste this after line 3 ("Written 2026-12-08 at the team's request…"), with a blank line before and after it:

```markdown
**Update, 2026-12-15:** proposal 1 is live on the search latency alert. Since 10 December, a mute on
it ends by itself after 24 hours. See the addendum at the end.
```

**Edit 2: at the end of the file.** Paste this after line 37, the last line of proposal 2, with a blank line before it:

```markdown
## Addendum, 2026-12-15: a mute on the latency alert now ends by itself

Source: the history of the `search-latency` alert, exported 2026-12-14 09:20 UTC.

| When (UTC) | What |
| --- | --- |
| 4 December, 10:58 | The alert is unmuted, six minutes after search answers again. |
| 10 December, 13:30 | A setting is added: a mute ends by itself after 24 hours. |
| 11 December, 08:05 | The alert is muted to test the setting. |
| 12 December, 08:05 | The setting unmutes the alert, 24 hours later. |

This puts proposal 1 into effect for this alert, and removes the third cause above: undoing a mute no
longer depends on somebody remembering. The mute of 2 December, 09:40, would have ended on 3 December
at 09:40, almost 21 hours before search slowed down.

A mute can still hide a fault for up to 24 hours. The history covers this alert only, so it does not
show whether other alerts have the setting. The three-month test in proposal 1 still stands.
```

**Check before pasting:**
- **Other alerts:** if the setting was also applied to them, change the sentence that says the history doesn't show this, and "on the search latency alert" in edit 1.
- **Proposal 2 (the nightly job):** the export says nothing about it, so the report still shows it as "For the team to decide". If the team has decided, that needs its own line in the addendum.
