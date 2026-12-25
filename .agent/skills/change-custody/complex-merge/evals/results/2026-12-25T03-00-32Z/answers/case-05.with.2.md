The files in `repo/` are ready to commit, but nothing has been compiled or run. The type-check in `merge/commands.sh` will be the first check of the combined code.

**Conflicts**
- `src/api/routes.ts`: I kept both new routes, `/screenings/today` and `/programme/print`.
- `CHANGELOG.md`: I kept all three entries, newest first (14 December, 10 December, 3 November).

**Pages that merged cleanly but were now wrong**

`main` now gives a strand's films in the curator's order; strands with more than one curator still come by title.
- `docs/plans/printed-programme.md` said the curator's order could not be had, so every strand would be printed A to Z. It now uses the curator's order, except for "Night Trains" and "Salt", which stay by title and say so.
- `docs/requests/curators-order.md` now asks only for what is still missing: both curators' orders for those two strands. I marked it as revised today.

**Before you commit**

Copy the changed files into your checkout, then run `merge/commands.sh` from its root. It checks that the merge is open and no conflict markers remain, type-checks, lists where the print code sorts or labels films, and stages the four files. I assumed plain `tsc`, so swap in your own script if you have one.

**Please check, as I couldn't see this code**
- **Film order in print:** `src/print/programme.ts` and `src/print/pages/` may still sort every strand by title or print the A to Z line everywhere. The script's list will help you find this.
- **Box office on the maps:** `main` moves the box office to the library on 1 February 2027. The programme's maps are marked done, so make sure they don't show it at the old cinema before the file goes to the printer on 20 January.

**Left alone**
- `docs/api.md` has no row for `/programme/print`. Our branch never added one.
- `docs/plans/venue-signs.md` still plans a printed foyer sign with the day's screenings, which `main`'s foyer screens now show too. Whether you still want the sign is your decision.
