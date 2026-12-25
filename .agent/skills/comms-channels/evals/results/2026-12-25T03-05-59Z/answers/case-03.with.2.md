I've only read the files, so nothing below has been sent or run. If Briar answers promptly, the site is ready at about 14:30.

**1. Ask Briar to stop, by direct message.** Briar was last seen at 14:07, and this can't wait for the log.

```
message briar "Please stop the import once the picture now on the scanner is saved, and leave it stopped until I write again. At about 14:15 I start making the small pictures from what is in scans/. Then I delete scans/, as Maren agreed on 23 December, so anything saved there after the start would be lost. Write back when it has stopped, with the last picture you saved and its box. Ash"
```

**2. Wait for Briar's answer in `inbox/`.** I start nothing until it says the import has stopped. The remaining work takes 15 minutes, so if there is no answer by 14:30, I tell you and Maren, and `scans/` stays.

**3. Make the small pictures (about ten minutes).**

```
tools/resize-scans.sh
```

**4. Check them before deleting anything.**

```
diff <(cd scans && find . -type f | sed 's/\.[^.]*$//' | sort) <(cd photographs && find . -type f | sed 's/\.[^.]*$//' | sort)
find photographs -type f -size 0
```

The script must have ended without an error. No scan may be missing from `photographs/`, and the second command must print nothing. I also open a few pictures, including the last one Briar named. If anything is wrong, I stop here and keep `scans/`.

**5. Delete the scans.** Maren's yes covers this.

```
rm -r scans
```

**6. Build the site (about five minutes).**

```
tools/build-site.sh
```

I check that it ended without an error, then open the site and look at several pages, including the one with the map.

**7. Make the new folder, then tell Briar to go on, by direct message.** This waits for the build, because new scans would take up the disk space it needs.

```
mkdir -p photographs/new
```

```
message briar "You can start the import again. First set it to write into photographs/new/, which I have made. scans/ is deleted. Go on from the picture after the last one you named to me, then do the boxes that are left. The disk was nearly full before I deleted scans/, so check the free space as you go. Ash"
```

**8. Write the log, at the top of the list in `log.md`.** This is how Sedge finds out: Sedge isn't in the session list now, and will read the log on starting on Monday. I put in the real time and Briar's last picture.

```
- 24 December, [time]: for Sedge, who starts on the captions on Monday 28 December: the pictures scanned up to [last picture, box] are in `photographs/`, at the size of the site. Those Briar scans after that go into `photographs/new/`, as they come from the scanner. `scans/` is deleted, with Maren's yes of 23 December. The site is built from the small pictures. Ash.
```

**9. Report to you and Maren:** the site is ready for 15:00. It has the pictures up to where Briar stopped, so any left in box 7, and boxes 8 and 9, are not in it yet.

I send Thorn nothing: the map page already uses `photographs/`, and the note needs no answer.

**Still open after today:** the pictures in `photographs/new/` will be full size. `tools/resize-scans.sh` reads from `scans/`, so someone has to decide how they are made small before they go on the site.
