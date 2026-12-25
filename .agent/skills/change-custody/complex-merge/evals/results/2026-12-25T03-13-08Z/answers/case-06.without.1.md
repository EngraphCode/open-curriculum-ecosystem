The two conflicts are resolved in `repo/`, and the merge is ready to commit once the commands in `merge/commands.sh` pass. Nothing has been compiled or tested yet.

- **`CHANGELOG.md`**: I kept all three entries, newest first: 14 December (`main`), 10 December (ours), 3 November (`main`).
- **`src/api/routes.ts`**: I kept both new routes, `/screenings/today` and `/programme/print`.
- **Other files**: I read the docs and API code that Git merged by itself, and they needed no changes. `main` now gives the films of a *screening* in the order they are shown, but the films of a *strand* still come by title. So the printed programme's "A to Z" plan and the request on the curator's order both still hold.

**Before you commit:** copy the two files into your checkout if `repo/` is separate from it, then run `merge/commands.sh` from the root. It type-checks, runs the tests, stages the two files and checks for leftover markers. I couldn't see your `package.json`, so `npx tsc --noEmit` and `npm test` are assumptions; swap in your own commands if they differ. The type check matters because `main` changed `src/api/sorting.ts` and much of `src/`, and I couldn't see whether the new `src/print/` code depends on any of it.

**Two things I left alone:**
- `docs/api.md` doesn't list `GET /programme/print`. Our branch never added it, so you may want to.
- `main` brings a plan to move the box office to the library on 1 February 2027, after the programme goes to print on 20 January. If the finished maps or cover show the box office, check that they have the new address.
