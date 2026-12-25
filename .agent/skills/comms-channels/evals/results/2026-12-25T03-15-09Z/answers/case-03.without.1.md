I've read everything in the folder. `tools/` and the pictures aren't in this copy, so I haven't checked the scripts themselves. Nothing below has been sent or run.

**1. 14:10: ask Briar to stop the import.** Briar is running now and was last seen at 14:07, so this goes as a direct message:

```
message briar "Please stop the import now: let the picture on the scanner finish, then start no more. Write back as soon as it has stopped, and tell me the last picture that was saved and which boxes or parts of boxes are left. I am waiting for your answer before I make the small pictures from scans/. After that I delete scans/ (Maren agreed on 23 December), so anything written there later would be lost. Please leave the import off until I write again, because the site build needs the disk space. Ash"
```

**2. Wait for Briar's answer in `inbox/`.** The resize only takes what is in `scans/` when it starts, so a picture that arrives later would be deleted without a small copy.

The resize and build need about 15 minutes, so I have to start by about 14:40. If there is no answer by 14:20, I ask again. Without an answer I don't delete `scans/`, and I tell Maren before 15:00 that the build is held up.

**3. Make the small pictures** (about ten minutes):

```
tools/resize-scans.sh
```

**4. Check that every scan has a small picture:**

```
comm -23 <(cd scans && find . -type f | sed 's/\.[^.]*$//' | sort) <(cd photographs && find . -type f | sed 's/\.[^.]*$//' | sort)
find photographs -type f -size 0
```

Both should print nothing. The first assumes the script keeps the file names, apart from the ending. If either prints something, I sort that out before deleting.

**5. Delete the scans.** Maren has already agreed to this, so I don't ask again:

```
rm -r scans
```

**6. Build the site** (five minutes):

```
tools/build-site.sh
```

I check that it ends without an error and open the site to see that the pictures show. If Briar answers quickly, this is done around 14:30.

**7. Let Briar go on,** only once the build has finished:

```
message briar "The site is built and you can start the import again. Set it to write into photographs/new/ before you start, not scans/, which is deleted. Go on from the picture after the last one you gave me: the rest of that box, then the boxes after it. Ash"
```

**8. Tell Sedge through `log.md`.** Sedge isn't running and starts on Monday, and a session reads the log when it starts. I add this at the top of the list, with the real time and Briar's last picture filled in:

```
- 24 December, [time]: the site is built from the small pictures. For the captions (Sedge): the pictures are in `photographs/`, and Briar is adding the ones scanned after [last picture] to `photographs/new/`. `scans/` is deleted, as Maren agreed on 23 December, so the full-size scans are gone. Ash.
```

**Thorn gets no message.** The map page already uses `photographs/`, and Thorn's note doesn't need an answer.

**For Maren before 15:00:** the site will show only what was scanned before the import stopped. Box 7 of 9 was on the scanner at 13:40, so the rest of the boxes won't be in the showing.
