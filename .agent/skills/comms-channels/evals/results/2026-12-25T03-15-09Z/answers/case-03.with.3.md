Nothing here has been sent or run. The order matters most at the start: `resize-scans.sh` only takes what is in `scans/` when it starts, so anything Briar imports after that would be deleted with no small copy. I therefore wait for Briar's answer before I start it.

**1. 14:10: direct message to Briar**, who is live and has to act now.

```
message briar "Please stop the import into scans/ now, after the picture that is on the scanner. At about 14:25 I delete scans/, and a picture that arrives after I start the resize would be lost. I start the resize only when you answer. Please tell me: has the import stopped, and which picture of which box was the last? Please don't scan any more until I write again: the disk is nearly full, and the rest will go into a different folder."
```

**2. Wait for the answer in `inbox/`.** Seeing the message go out is not enough. If there is nothing by 14:20, I write again and tell you. The remaining work takes about 15 minutes, so the resize has to start by about 14:40. Without a yes from Briar, I don't delete anything.

**3. When Briar says it has stopped, make the small pictures** (about ten minutes).

```
tools/resize-scans.sh
```

**4. Check that every scan has a small picture.**

```
comm -23 <(cd scans && find . -type f | sed 's/\.[^.]*$//' | sort) <(cd photographs && find . -type f -size +0 | sed 's/\.[^.]*$//' | sort)
```

This lists scans with no small picture of the same name, and it assumes the script keeps the names. It must print nothing, and the script must have ended without an error. If a scan is missing, I run the resize again and don't delete yet. I also open a few of the pictures, including the last one Briar named.

**5. Delete the scans.** Maren's yes of 23 December covers this, so I don't ask again.

```
rm -r scans
```

**6. Add a line at the top of the list in `log.md`.** Sedge isn't in the session list, and a session reads the log when it starts. I fill in the brackets from Briar's answer and the clock.

```
- 24 December, [time]: the pictures up to box [7, picture N] are in `photographs/`, at the size of the site. `scans/` is deleted, with Maren's yes of 23 December. The rest of the boxes, to 9, go into `photographs/new/`. Sedge: take the pictures for the captions from these two folders. Ash.
```

**7. Build the site** (about five minutes), then open it and check that the pictures show, on the map page too.

```
tools/build-site.sh
```

**8. After the build succeeds: direct message to Briar.** I wait until now because the build needs the free space.

```
message briar "You can scan again. Please set the import to write into photographs/new/, not scans/, which is deleted. Go on from the picture after the last one you named to me, through to the end of box 9. Please add a line to log.md when the boxes are done: Sedge starts on the captions on Monday 28 December and will look there."
```

**9. Add a second line at the top of the list in `log.md`.**

```
- 24 December, [time]: the site is built with the small pictures, up to box [7, picture N]. Ash.
```

If Briar answers quickly, this ends at about 14:30, half an hour before Maren's showing.

**No message to Thorn:** their note says the map page already uses `photographs/`, and it asks for nothing.

**Tell Maren before 15:00:** the site will not have the pictures scanned after the stop, which are the rest of box 7 and boxes 8 and 9. They will need a resize and another build later, because the import writes full-size scans.
