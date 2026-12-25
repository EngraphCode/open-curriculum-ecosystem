I've only read the files here: nothing below has been sent or run. `tools/` isn't in this copy, so I haven't seen inside either script.

**1. 14:10: message Briar.** It goes directly because Briar is live and I need a reply.

```
message briar "Please stop the import now, once the picture on the scanner is saved, and keep it stopped until I write again. At 15:00 Maren shows the site. Before that I make the small pictures from scans/ and then delete scans/, as Maren agreed on 23 December. Anything written there after I start would be lost. Please reply when the import has stopped, with the box and the last picture saved. The rest will go into photographs/new/, so please also tell me if the import can't write there. Ash"
```

I wait for the reply in `inbox/`. The remaining work takes about 15 minutes plus checks, so 14:35 is my limit. If Briar hasn't answered by then, I tell Maren and don't delete anything.

**2. When Briar confirms: make the small pictures (about ten minutes).**

```
tools/resize-scans.sh
```

**3. Check that every scan has a small picture.**

```
comm -23 <(cd scans && find . -type f | sed 's/\.[^.]*$//' | sort) <(cd photographs && find . -type f | sed 's/\.[^.]*$//' | sort)
find photographs -type f -size 0
```

Both should print nothing, and the script must have finished without an error. If not, I stop and fix that before deleting. I also open a few pictures, including the last one Briar named.

**4. Delete the scans.** Maren has already approved this, so I don't ask again.

```
rm -r scans
```

**5. Build the site (five minutes), then open it.** I check the map page and a few pictures.

```
tools/build-site.sh
```

**6. Add the record at the top of the list in `log.md`.** Sedge isn't in the session list and will read the log on starting on Monday, so no message is needed. I fill in the brackets from Briar's reply and the clock.

```
- 24 December, [time]: the site is built from the small pictures. Boxes 1 to [box, last picture] are in `photographs/`. The rest, up to box 9, go into `photographs/new/` as Briar scans them. Captions: use these two folders. `scans/` is deleted, as Maren agreed on 23 December, so there are no full-size copies of the pictures in `photographs/`. Ash.
```

**7. Message Briar again.** This waits until after the build because the disk is nearly full.

```
message briar "The site is built and scans/ is gone. You can start the import again, from the picture after [box, last picture]. Please set it to write into photographs/new/, not scans/. Sedge starts on the captions on Monday and will look there, so please add a line to log.md when box 9 is done. Ash"
```

If Briar has said the import can't write there, I settle that first and correct this message and the log line.

**No message to Thorn.** The map page already uses `photographs/`, and Thorn's note needs no answer.

**8. Tell Maren.** If Briar replies promptly, this is at about 14:30:

> The site is ready for 15:00, with boxes 1 to [box, last picture]. The remaining pictures are still being scanned and won't be in today's showing. `scans/` is deleted, as you agreed.
