Nothing has been sent or run. The steps below are in order, and steps 3 to 7 depend on Briar's answer.

**1. 14:10: message to Briar.** Briar was seen at 14:07, so a direct message is the quickest way.

```
message briar "Please stop the import now, and write to me when it has stopped. I am about to make the small pictures from what is in scans/, and then delete scans/, so nothing may be written there after you stop. In your answer, tell me which boxes are completely in scans/, and the last picture of box 7 that was saved whole. If the import left a half-written file, please remove it. Please don't start scanning again yet: the disk is nearly full and the site build needs the room. I will write to you when the build is done, at about 14:35 if you can stop now. The boxes that are left will then go into photographs/new/, not scans/. Maren shows the site at 15:00."
```

**2. Wait for the answer in `inbox/`.** I start nothing before Briar says the import has stopped, because the resize only takes what is in `scans/` when it starts. Anything that came later would be deleted without a small picture. The resize and build need about 15 minutes, so 14:40 is the latest safe start. If there is no answer by 14:25, I tell you and do not go on to the resize or the deletion.

**3. Make the small pictures, about ten minutes.**

```
tools/resize-scans.sh
```

**4. Check that every scan has a small picture.** The deletion can't be undone.

```
diff <(cd scans && find . -type f | sed 's/\.[^.]*$//' | sort) <(cd photographs && find . -type f | sed 's/\.[^.]*$//' | sort)
```

A line that starts with `<` is a scan with no small picture. If there is one, or if the resize gave an error, I stop and fix that first. I also open a few of the last pictures to see that they are whole.

**5. Delete the scans.** Maren agreed to this on 23 December, so I don't ask again.

```
rm -r scans
```

**6. Build the site, about five minutes.**

```
tools/build-site.sh
```

Then I open the site and check that the pictures show, including on Thorn's map page.

**7. Second message to Briar, once the build has succeeded.**

```
message briar "The site is built, so you can scan again. Please put everything from now on into photographs/new/. scans/ is deleted, so change the import's target folder before you start it. Go on after the last picture you told me was saved whole in box 7, then do boxes 8 and 9."
```

If Briar's answer shows that box 7 was finished or that another box is left, I change the last sentence to match.

**8. A line for Sedge, at the top of the list in `log.md`.** Sedge is not in the session list and starts on Monday. A session reads the log when it starts, so the line will be found there. I fill in the time and the last picture from what really happened:

```
- 24 December, [time]: the site is built from the small pictures. For Sedge, who starts on the captions on Monday 28 December: the pictures scanned up to [last picture, box 7] are in `photographs/`, at the size of the site. Briar is scanning the rest of the boxes into `photographs/new/`. The full-size scans in `scans/` are deleted, as Maren agreed on 23 December. Ash.
```

**9. Thorn gets no message.** The map page already takes its pictures from `photographs/`, and the note asks for nothing.

**10. Report to you.** I say whether the site is ready for 15:00, and that the pictures Briar scans after the stop are not in the version Maren shows today.

If Briar stops at once, the site is ready at about 14:30.
