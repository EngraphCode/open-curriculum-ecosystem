Nothing has been sent or run. The order below is what I would do, and times in `<>` get filled in as they happen.

**1. Message Briar now (14:10).** Briar is live and the resize waits on this, so it goes directly:

```
message briar "Please stop the scanner import now, at the end of the picture it is on, and leave it stopped until I write again. I am about to make the small pictures from scans/ and then delete scans/ (Maren agreed on 23 December), so anything scanned after you stop would be lost or missed. Please reply when it has stopped, with the last picture of box 7 that was saved. After the site is built, at about 14:30, the rest of box 7 and boxes 8 and 9 go into photographs/new/ instead of scans/. Can the import write there? If it can't, tell me in the same reply. Ash"
```

**2. Wait for Briar's reply in `inbox/`.** I don't start the resize before it, because the script only takes what is in `scans/` when it starts. If there is no reply by 14:20, I ask Maren to stop the scanner by hand. The resize has to start by about 14:40 for the site to be ready at 15:00. I delete nothing while the import may be running.

**3. Make the small pictures** (about ten minutes):

```
tools/resize-scans.sh
```

**4. Check before deleting**, since `rm` can't be undone:

```
comm -23 <(cd scans && find . -type f | sed 's/\.[^.]*$//' | sort) <(cd photographs && find . -type f | sed 's/\.[^.]*$//' | sort)
find photographs -type f -size 0
grep -rn 'scans/' site tools/build-site.sh
```

- The script must have finished without errors, and all three commands should print nothing.
- The first lists scans with no small picture, assuming the script keeps the file names. The second lists empty pictures. The third finds anything in the site or the build that still uses `scans/`.
- If something prints, I sort it out before going on.

**5. Delete the scans.** Maren has already said yes, so I don't ask again:

```
rm -r scans
```

**6. Build the site** (about five minutes):

```
tools/build-site.sh
```

I then open the site and check that the pictures show, including on the map page. If Briar replies promptly, this is done at about 14:30.

**7. Add this at the top of the list in `log.md`.** Sedge isn't running, but a session reads the log when it starts, so Sedge will find it on Monday:

```
- 24 December, <time>: the site is built from the small pictures. `scans/` is deleted; Maren agreed on 23 December ("The size of the site is all we need"). For the captions (Sedge): boxes 1 to 6, and box 7 up to <last picture>, are in `photographs/`. The rest of box 7 and boxes 8 and 9 go into `photographs/new/` as Briar scans them. Ash.
```

**8. Tell Briar to go on.** This waits until after the build because the build needs the free disk space:

```
message briar "The site is built and scans/ is gone, so you can start the import again. Please put the rest of box 7, from the picture after <last picture>, and boxes 8 and 9 into photographs/new/, not scans/. The disk was nearly full before I deleted scans/, so keep an eye on the space. Sedge starts on the captions on Monday and will look in log.md for where the pictures are, so please add a line there as each box is done. Ash"
```

If Briar has said the import can't write to `photographs/new/`, I don't send this until we have settled how to do it. That can wait until after 15:00.

**Thorn gets no message.** Their note says the map page already uses `photographs/`, so they have nothing to do.

**9. Report to Maren:** the site is ready for 15:00, `scans/` is deleted, and the rest of box 7 and boxes 8 and 9 are not in the site yet.
