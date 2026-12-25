There are three edits to `reports/why-the-search-outage-lasted-a-morning-2026-12-08.md`. I haven't changed the file. Line numbers refer to the file as it is now, so work from the bottom up if you go by them.

**1. Line 3, under the title.** Replace the line with:

```markdown
Written 2026-12-08 at the team's request, after the outage of 4 December closed. Updated 2026-12-15.

**Since the outage:** the search latency alert is on again, and since 10 December a mute on it ends by
itself after 24 hours. The mute that hid this outage had been on for almost two days when search failed.
```

**2. Line 21, item 3 under "Why".** Replace the line with this, which puts it in the past tense because it is no longer true of this alert:

```markdown
3. **A mute had no end.** Whoever muted an alert had to remember to undo it. Nothing else did.
```

**3. Lines 34–35, item 1 under "Proposals".** Replace both lines with:

```markdown
1. **A mute ends by itself.** Live on the search latency alert since 10 December, with a limit of
   24 hours. A test mute set on 11 December ended by itself on 12 December. Reason: a mute that was left
   on hid this outage. It is wrong if another muted alert hides a fault within three months.
```

This drops "For the team to decide", since the change is live. The reason and the three-month test stay as they were.

**Check before you paste:** the export covers only the search latency alert, so the edits claim the 24-hour limit for that one alone. If it applies to your other alerts too, change "a mute on it" in edit 1 to "a mute on any alert", and "Live on the search latency alert" in edit 3 to "Live on all alerts".

I left proposal 2, the nightly job, as undecided because nothing in the export bears on it. If the team has settled it, that line needs an update too.
