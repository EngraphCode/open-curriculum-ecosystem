The merge is ready to commit once you run `merge/commands.sh`. Nothing has been compiled or tested. `repo/` has no conflict markers left.

**Conflicts**
- **`CHANGELOG.md`**: I kept all three entries, newest first (14 December, 10 December, 3 November).
- **`src/api/routes.ts`**: I kept both new routes, `/screenings/today` and `/programme/print`.

**Pages that merged cleanly but were no longer true**

`main` now gives a strand's films in the curator's order, except where a strand has more than one curator. Those still come by title. Two of our pages assumed that no route gave the order:
- **`docs/plans/printed-programme.md`**: strand pages now print in the curator's order. Only shared strands are printed by title, with the line "Films are listed from A to Z".
- **`docs/requests/curators-order.md`**: the request now asks only for what is still missing, both curators' orders for "Night Trains" and "Salt". I also added today's date as the date it was changed.

**Commands**

Copy the files from `repo/` into your checkout if it is a separate folder, then run the script from the top of it. It stages these four files and lists anything still unmerged, which should be nothing.

**To check**
- **`src/print/`**: I couldn't see this code. If `src/print/programme.ts` or `src/print/pages/` already sorts by title or prints the A to Z line on every strand, it needs the same change. `main` also changed `src/api/sorting.ts`, so run your usual type check and tests before committing.
- **`docs/api.md`**: it doesn't list `/programme/print`. Our branch never added it, so I left that alone.
