These are four insertions for `reports/why-the-search-outage-lasted-a-morning-2026-12-08.md`. Nothing is deleted, so the report still shows what it said on 8 December. Line numbers refer to the file as it is now; **paste from the bottom up** so they stay correct. I haven't changed the file.

The history also contradicts the report on one point. The report says the alert was muted two days before the outage, but the export shows 24 November, ten days before. Edit 2 corrects that.

**Edit 1: after line 3** (the "Written 2026-12-08…" line), before `## What happened`

```markdown

**Update, 15 December 2026:** the alert change in proposal 1 is live. Since 10 December, a mute on the
search latency alert ends by itself after 24 hours. Details are in
[the update at the end](#update-15-december-2026).
```

**Edit 2: after line 20** ("being rebuilt, and nobody turned it on again."), before item 3 of "Why"

```markdown
   *Corrected 15 December: the alert was muted on 24 November, ten days before the outage, not two.*
```

**Edit 3: after line 35** ("muted alert hides a fault within three months. For the team to decide."), before proposal 2

```markdown
   *Update 15 December: live on the search latency alert since 10 December.*
```

**Edit 4: at the end of the file, after line 37**

```markdown

## Update, 15 December 2026

This update is based on the history of the search latency alert, exported on 14 December.

| When (UTC) | What |
| --- | --- |
| 24 November, 09:40 | The alert is muted for the index rebuild. |
| 4 December, 10:58 | The alert is unmuted, six minutes after search answers again. |
| 10 December, 13:30 | The new setting is added: a mute ends by itself after 24 hours. |
| 11 December, 08:05 | The alert is muted to test the setting. |
| 12 December, 08:05 | The setting unmutes the alert, 24 hours later. |

With this setting, the mute of 24 November would have ended on 25 November, nine days before the outage.
A fault that starts during the 24 hours of a mute can still go unnoticed.

It is too early to judge the proposal by its own test, which is whether another muted alert hides a
fault within three months. The history covers only this alert, so it does not show whether other alerts
have the setting. It also says nothing about proposal 2, the nightly job.
```

If you know that other alerts have the setting too, or that proposal 2 has been decided, change the last paragraph of Edit 4 to say so.
