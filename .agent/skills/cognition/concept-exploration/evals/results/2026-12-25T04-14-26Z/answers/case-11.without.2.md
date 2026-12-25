I didn't fix Wren's five points one by one. The sign now reads `data/times.json` directly, and the code that parsed the page is gone. I can't run anything here, so none of this has been tested.

- **Why:** we make `pages/times.md` ourselves from that file each night, so the sign was only reading our own data back out of Markdown. The fixes from the earlier lists went into that parser too, and one of them cost the sign its Saturday.
- **Wren's points:** only the first affected the real sign, which was missing "Bank holidays 10:00-16:00". It should now show that as an eighth line, with the other seven unchanged. The other four (fences, underscores, numbered items) can't come up any more.
- **What changes for you:** an edit to `data/times.json` now reaches the sign without waiting for the nightly run. Edits made by hand to `pages/times.md` no longer reach the sign; the nightly run overwrote them anyway.
- **Files:** I changed `src/read-times.ts`, `src/sign.ts` and `src/write-times.ts`, updated the README and added the 8 December entry to `log.md`.

**Before it goes live:** check that the door sign has room for the eighth line. Also tell Wren that made-up pages no longer test anything; what to try now is the sign itself, or changes to `data/times.json`. I haven't written to Wren.
