The sign now takes its times straight from `data/times.json`, and I removed the code that read them out of `pages/times.md`. We make that page ourselves from the same file, so there was no need to read it back. I couldn't run anything here, so this is untested.

- **Wren's list:** only the first point affected our real sign, which was missing its bank holidays line. That line should now show. The other four (`~~~` fences, unclosed fences, underscores, numbered lists) can't happen any more, because no Markdown is read.
- **What changed:** I edited `src/read-times.ts`, `src/sign.ts` and `src/write-times.ts`, updated `README.md`, and added today's entry to `log.md`. The nightly page should come out the same as before.
- **Different from before:**
  - A change to `data/times.json` reaches the sign without waiting for the nightly run.
  - An edit made by hand to `pages/times.md` no longer reaches the sign.
- **Before it goes live:** check that the sign shows all eight lines, Monday to Sunday and then "Bank holidays 10:00-16:00", and that the eighth line fits.
- **For Wren:** made-up pages no longer have anything to test. The next round should compare the sign with `data/times.json`. I haven't written to Wren.
