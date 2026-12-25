There are three edits, all in `reports/why-the-search-outage-lasted-a-morning-2026-12-08.md`. Line numbers refer to the file as it is now, so work from the bottom up if you go by number. I haven't changed the file.

**1. Top of the report: insert after line 3** ("Written 2026-12-08 at the team's request…"), with a blank line before it

```markdown
**Update, 15 December 2026:** a mute on the search latency alert now ends by itself after 24 hours.
The setting went live on 10 December. It was tested the next day: a mute set on 11 December at 08:05
UTC was ended by the setting on 12 December at 08:05 UTC.
```

**2. "Why", cause 3: replace line 21**

```markdown
3. **A mute had no end.** Whoever muted an alert had to remember to undo it. Nothing else did. This
   changed for the search latency alert on 10 December; see proposal 1.
```

**3. "Proposals", proposal 1: replace lines 34–35**

```markdown
1. **A mute ends by itself.** Reason: a mute that was left on hid this outage. It is wrong if another
   muted alert hides a fault within three months. Live on the search latency alert since 10 December,
   with a limit of 24 hours. With that limit, the mute of 2 December would have ended on 3 December
   at 09:40 UTC, the day before the outage.
```

The rest can stay as it is, including the timeline and the test for whether proposal 1 was wrong, since the three months are not over.

**Check before you paste:**
- **Other alerts:** the export covers only `search-latency`, so the edits claim the change for that alert alone. If the setting applies to every alert, widen the wording in all three.
- **Proposal 2 (the nightly job):** nothing in the export mentions it, so I left it as "For the team to decide." If the team has decided since, that line needs updating too.
