Here are four edits to `reports/why-the-search-outage-lasted-a-morning-2026-12-08.md`. Line numbers refer to the file as it is now, so paste from the bottom up or match on the text. I haven't changed the file.

**Edit 2 corrects an error in the report.** It says the alert was muted two days before the outage, but the history shows 24 November at 09:40, ten days before.

**1. After line 3 ("Written 2026-12-08…"), insert a blank line and then:**

```markdown
**Updated 2026-12-15.** The search latency alert can no longer stay muted by accident: since
10 December, a mute on it ends by itself after 24 hours. In a test, a mute set on 11 December at
08:05 UTC ended on 12 December at 08:05 UTC. This update also corrects when the alert was muted
before the outage: ten days before, not two.
```

**2. Under "Why", replace lines 19–20 (item 2) with:**

```markdown
2. **Nobody was told.** The latency alert was muted on 24 November, ten days before the outage, while
   the index was being rebuilt, and nobody turned it on again until the outage was over.
```

**3. Under "Why", replace line 21 (item 3) with:**

```markdown
3. **A mute had no end.** Whoever muted an alert had to remember to undo it. Nothing else did. This
   has since changed for the search latency alert (see proposal 1).
```

**4. Under "Proposals", replace lines 34–35 (item 1) with:**

```markdown
1. **A mute ends by itself.** Reason: a mute that was left on hid this outage. It is wrong if another
   muted alert hides a fault within three months. Live on the search latency alert since 10 December:
   a mute ends after 24 hours.
```

**Two things to check:**
- **Other alerts:** the export covers only `search-latency`, so the edits claim the change for that alert alone. If it applies to all alerts, widen the wording in edits 1, 3 and 4.
- **Proposal 2 (the nightly job):** nothing in the export mentions it, so I left it as "For the team to decide". If that has been decided, line 37 needs an update too.
