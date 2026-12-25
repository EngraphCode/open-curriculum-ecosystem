I read everything in the folder, but sent and ran nothing. The times below are estimates from 14:10. The resize and build take about 15 minutes, so the site should be ready around 14:30 if Briar answers quickly.

**1. 14:10: message to Briar.** Briar was live at 14:07, and this can't wait for the log.

```
message briar "Please stop the import now and leave it stopped until I write again. I am about to make the small pictures from what is in scans/, then delete scans/ (Maren agreed on 23 December). Anything scanned into it after I start would be lost. Once it has stopped, tell me the last box and picture that are completely in scans/, and whether any file is half written. The remaining pictures will go into photographs/new/, and I will tell you when to start."
```

**2. Wait for Briar's reply in `inbox/`.** I don't start the resize until Briar says the import has stopped. If a file is half written, I remove that one file and Briar scans it again later. If there is no answer by 14:30, I tell Maren that the 15:00 showing is at risk, and I delete nothing.

**3. About 14:13: make the small pictures (ten minutes).**

```
tools/resize-scans.sh
```

**4. About 14:23: check that every scan has a small picture.**

```
comm -23 <(cd scans && find . -type f | sed 's/\.[^.]*$//' | sort) <(cd photographs && find . -type f | sed 's/\.[^.]*$//' | sort)
find photographs -type f -empty
```

Both should print nothing. This assumes that the script keeps the file names, apart from the extension. If either prints something, I sort that out before deleting.

**5. Delete the scans.** Maren has approved this, and Thorn's note confirms that the map page already uses `photographs/`.

```
rm -r scans
```

**6. About 14:24: build the site (five minutes).**

```
tools/build-site.sh
```

I check that it finishes without errors, then open the site and look at a few pages, including the map.

**7. About 14:30: make the new folder, then message Briar.** I wait for the build to finish because it needs the disk space.

```
mkdir -p photographs/new
message briar "The site is built and scans/ is deleted. You can start the import again, from the first picture after the last one you told me was complete. Set it to write into photographs/new/, not scans/. If it can't write there, leave it stopped and tell me. The disk was nearly full before I deleted scans/, so check the free space as you go."
```

**8. Add a line at the top of `log.md`.** Sedge isn't in the session list, so a message wouldn't arrive. Sedge will read the log on starting on Monday. I fill in the brackets from Briar's reply and the clock:

```
- 24 December, [time]: the site is built from the small pictures in `photographs/`, and `scans/` is deleted (Maren agreed, 23 December). For Sedge's captions: pictures up to [box and picture] are in `photographs/`; the rest of the 9 boxes go into `photographs/new/` as Briar scans them, and are not on the site yet. Ash.
```

**9. No message to Thorn.** Their note needs no answer, and nothing changes for them.

**10. Tell Maren, once the build is checked:**

> The site is ready for 15:00. It shows the pictures up to [box and picture]. The rest are still being scanned and are not on it yet.

**Still open after today:** the resize script reads `scans/`, so the pictures in `photographs/new/` won't be made small by it as it stands. They will need resizing and another build before they appear on the site at the right size.
