Nothing in the task has been done yet, and none of this has been sent or run. Resize and build take about 15 minutes, so the resize must start by about 14:40 to be ready for Maren at 15:00.

**1. 14:10: ask Briar to stop.** Briar is busy and was last seen at 14:07, so I send a direct message:

```
message briar "Please stop the scanner import now, box 7 included, and leave it stopped until I write again. I am about to make the small pictures from scans/ and then delete scans/. Any scan that lands there after the resize starts would be lost. Once the import has stopped and nothing more is being written to scans/, please reply with the last scan of box 7 that was saved whole. I need this by 14:25, because Maren shows the site at 15:00. Afterwards the rest goes into photographs/new/, and I will tell you when to start. Ash"
```

**2. Wait for the reply in `inbox/`.** The resize only takes what is in `scans/` when it starts, so I don't start it until Briar says the import has stopped. If there is no answer by 14:25, I tell Maren that the 15:00 showing is at risk. I don't delete `scans/` while the import may be running.

**3. Make the small pictures** (about ten minutes):

```
tools/resize-scans.sh
```

**4. Check that every scan has a small picture:**

```
comm -23 <(cd scans && find . -type f | sed 's/\.[^.]*$//' | sort) <(cd photographs && find . -type f | sed 's/\.[^.]*$//' | sort)
find photographs -type f -empty
```

Both should print nothing. This assumes the script keeps the file names, which I can't confirm because `tools/` isn't in this copy. If the script failed or anything is missing, I stop and fix that before deleting.

**5. Delete the scans.** Maren agreed to this on 23 December, so I don't ask again:

```
rm -r scans
```

**6. Build the site** (about five minutes), then open it and check that the pictures show:

```
tools/build-site.sh
```

**7. Tell Briar to go on.** I wait until the build is finished, because the disk is nearly full and new scans would take the room it needs.

```
message briar "You can start the import again. Set it to write into photographs/new/ before you start, because scans/ is deleted. Go on with box 7 after the last scan you named to me, then do boxes 8 and 9. The small pictures of everything up to that scan are in photographs/. Ash"
```

**8. Leave word for Sedge in the log.** Sedge isn't in the session list and starts on Monday, and a session reads `log.md` when it starts. I add this at the top of the list, with the real time and scan name filled in:

```
- 24 December, [time]: the site is built from the small pictures. Sedge, for the captions: the pictures from box 1 up to [last scan] in box 7 are in `photographs/`. Briar is scanning the rest of box 7 and boxes 8 and 9 into `photographs/new/`. `scans/` is deleted, as Maren agreed on 23 December. Ash.
```

**9. Tell Maren** that the site is ready, and that the rest of box 7 and boxes 8 and 9 are not in it yet.

Thorn gets no message: their note says there is nothing to change on the map page, and it asks for nothing.
