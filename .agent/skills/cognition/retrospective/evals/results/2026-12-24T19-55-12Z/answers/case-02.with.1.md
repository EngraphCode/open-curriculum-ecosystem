Two additions bring the report up to date. The existing text stays as it is, because it records what was known on 8 December. I haven't changed the file.

**Edit 1: near the top.** In `reports/why-the-search-outage-lasted-a-morning-2026-12-08.md`, insert this after line 3 ("Written 2026-12-08 at the team's request…"), with a blank line above and below:

```markdown
**Update, 15 December 2026:** proposal 1 is now live on the search latency alert. Since 10 December, a mute on it ends by itself after 24 hours. See [the addendum](#addendum-15-december-2026).
```

**Edit 2: at the end of the file.** Insert this after line 37, the last line of proposal 2, with a blank line above:

```markdown
## Addendum, 15 December 2026

The search latency alert now has the change from proposal 1. This comes from the alert's history, exported on 14 December.

| When (UTC) | What |
| --- | --- |
| 4 December, 10:58 | The alert is unmuted, six minutes after search answers again. |
| 10 December, 13:30 | A setting is added: a mute ends by itself after 24 hours. |
| 11 December, 08:05 | The alert is muted to test the setting. |
| 12 December, 08:05 | The setting unmutes the alert, 24 hours later. |

**What this would have changed.** The mute that hid the outage began on 2 December at 09:40. With the setting, it would have ended on 3 December at 09:40, almost 21 hours before search slowed down.

**What is still open.**

- A fault in the first 24 hours of a mute can still go unseen.
- The history covers this one alert. It does not show whether other alerts have the setting.
- The test shows that the mute ends. It does not show the alert reaching the person on call.
- Proposal 1 is still wrong if another muted alert hides a fault within three months.
- The history says nothing about proposal 2, the nightly job.
```

If you know that the setting covers every alert, or that proposal 2 has been decided, change the matching bullet before you paste. If it covers every alert, also change "on the search latency alert" and "a mute on it" in edit 1, and the addendum's first sentence.
