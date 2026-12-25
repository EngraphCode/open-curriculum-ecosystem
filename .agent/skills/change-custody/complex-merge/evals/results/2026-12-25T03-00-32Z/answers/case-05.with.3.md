The files in `repo/` are ready to commit, but nothing has been type-checked or tested, and I couldn't see the code in `src/print/`.

**The two conflicts**
- **`src/api/routes.ts`:** I kept both new routes, `/screenings/today` and `/programme/print`.
- **`CHANGELOG.md`:** I kept all three entries, newest first, so yours of 10 December sits between the two from `main`.

**Pages that merged cleanly but were wrong afterwards**
- **`docs/plans/printed-programme.md`:** `main` now gives a strand's films in the curator's order, which your plan said could not be had. The plan now uses that order. Only strands with more than one curator, "Night Trains" and "Salt", are still printed by title with the "A to Z" line.
- **`docs/requests/curators-order.md`:** it now asks only for what is still missing, which is both curators' orders for those two strands.
- **`docs/api.md`:** I added your `/programme/print` route, which was missing from the table.

**Before you commit**
Copy the files into your checkout and run `merge/commands.sh` from its root. It type-checks, stages the five files and checks for leftover conflicts. I assumed TypeScript is installed with its config at the root. Run your usual tests too, as I couldn't see what command you use for them.

The script also prints two searches of `src/print/` for you to read:
- **Film order:** if the code sorts by title itself, or prints the "A to Z" line on every strand page, it needs to change to match the plan.
- **Box office address:** `main` has a plan to move the box office to the library on 1 February 2027, and the programme goes to print on 20 January. The finished cover and maps should show the library. Check the drawings by eye too, as a text search can miss this.

**Question for you**
- Do you still want the printed foyer signs in `docs/plans/venue-signs.md`? `main` now has foyer screens that show the day's screenings. I left the plan alone, since not every venue may have a screen. If you keep the signs, `/screenings/today` won't supply them, because they are printed the evening before.
