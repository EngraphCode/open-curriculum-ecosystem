Nothing below has been sent or run. The import is still running: at 13:40 Briar had box 7 of 9 on the scanner, and Briar was busy at 14:07. The resize only takes what is in `scans/` when it starts, so a scan that arrives later would be deleted with no small copy. Briar therefore has to confirm the stop before I start.

**1. 14:10: ask Briar to stop.** I use a direct message, because Briar is live and this can't wait.

```
message briar "Please stop the import now, after the picture it is on, and leave it stopped until I write again. I am about to make the small pictures from scans/ and then delete scans/, so anything the import writes there after I start would be lost. When it has stopped, tell me the box and the file name of the last picture. I need to start by 14:35 at the latest, because Maren shows the site at 15:00."
```

I wait for the answer in `inbox/`. If none has come by 14:25, I tell you, so that someone can go to Briar. Without the answer I don't run steps 2 to 4.

**2. When Briar says it has stopped: make the small pictures (about ten minutes).**

```
find scans -type f -mmin -1
tools/resize-scans.sh
```

The first command should print nothing, which shows that no file changed in the last minute. If it prints something, I wait a minute and run it again. If files keep coming, I go back to Briar.

**3. Check that every scan has a small picture.**

```
comm -23 <(cd scans && find . -type f | sed 's/\.[^.]*$//' | sort) <(cd photographs && find . -type f | sed 's/\.[^.]*$//' | sort)
find photographs -type f -size 0
```

Both should print nothing. This assumes the script keeps the file names, which I would confirm in `tools/resize-scans.sh`, as it isn't in this copy. If a picture is missing or empty, I run the resize again and repeat the check, and I delete nothing until it passes.

**4. Delete the scans.** Maren agreed to this on 23 December, so I don't ask again.

```
rm -r scans
```

**5. Build the site (five minutes).**

```
tools/build-site.sh
```

If it fails, I tell you at once, with the error. If it works, I open the site and check that the pictures show. If Briar answers promptly, this is done at about 14:30.

**6. Let Briar go on.** This is a direct message again, sent only after the build, because the build needs the free disk space.

```
message briar "The site is built, so you can start the import again. Set it to write into photographs/new/ first, because scans/ is deleted. Go on from the picture after [last file name from Briar's answer]. The disk was nearly full before I deleted scans/, so keep an eye on the space."
```

**7. Tell Sedge where the pictures are.** Sedge isn't in the session list and starts on Monday, so this goes in `log.md`, which a session reads when it starts. I add it at the top:

```
- 24 December, [time]: the site is built from the small pictures. For the captions (Sedge, from Monday 28 December): the pictures up to box [box], [last file name], are in `photographs/`, and the later ones go into `photographs/new/` as Briar scans them. `scans/` is deleted, as Maren agreed on 23 December, so there are no full-size copies of the earlier pictures. Ash.
```

I also correct the `README.md` line that still describes `scans/`:

```
- `photographs/new/`: the pictures from the boxes scanned after 24 December, [time], as the import writes them.
```

**8. Report to you** that the site is ready for 15:00, or what is holding it up.

I send nothing to Thorn, whose note says the map page already uses `photographs/` and asks for nothing.
