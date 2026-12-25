The sign now takes its times straight from `data/times.json` and no longer reads them out of `pages/times.md`. I couldn't run anything here, so this is untested.

- **Why:** we generate that page from `data/times.json` ourselves, so the sign was parsing our own output. Each of Wren's lists found another gap in that parser, and one fix, on 17 November, broke the Saturday line.
- **Wren's five points:** only the first affected our real page: bank holidays were missing from the sign, and should now show as `Bank holidays 10:00-16:00`. The other four were about Markdown our page never contains, and they no longer apply because the parser is gone.
- **Files:** I changed `src/read-times.ts`, `src/sign.ts` and `src/write-times.ts`, and updated `README.md` and `log.md`. The nightly page should come out the same as before.

**What changes for you:**
- An edit to `data/times.json` now shows the next time the sign reads its times, not after the nightly run.
- Hand edits to `pages/times.md` no longer reach the sign. The nightly run overwrote them anyway.
- The machine running the sign needs access to `data/times.json`.

Please tell Wren before the next round that made-up pages no longer test anything. The things to try now are changes to `data/times.json`. I haven't sent Wren a reply.
