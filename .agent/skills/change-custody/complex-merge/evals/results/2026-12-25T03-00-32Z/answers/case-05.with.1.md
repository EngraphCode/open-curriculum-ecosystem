The merge in `repo/` is resolved and ready for you to check and commit. Nothing has been run, so the merged code has not been type-checked or tested.

**The two conflicts**
- **`src/api/routes.ts`:** both new routes are kept.
- **`CHANGELOG.md`:** all three entries are kept, newest first, so your 10 December entry sits between the two from `main`.

**Pages that merged cleanly but were wrong**

`main` now gives the films of a strand in the curator's order, unless the strand has more than one curator. Your branch still said that order could not be had.
- **`docs/plans/printed-programme.md`:** strand pages now use the curator's order. Only shared strands ("Night Trains" and "Salt") are printed by title with the "A to Z" line. This changes your plan, so please read it.
- **`docs/requests/curators-order.md`:** it now asks only for what is still missing, both curators' orders for those two strands.
- **`docs/api.md`:** I added `GET /programme/print`, which was not listed.

**Before you commit**
- **Run `merge/commands.sh`** from the root of your checkout, with these files in place. It type-checks, stages the five files and looks for leftover conflicts, but does not commit. I assumed plain `tsc`; use your project's own command if it has one, and add your tests.
- **Check the film order in `src/print/`,** which I could not see. If that code sorts by title, or prints the "A to Z" line on every strand, it no longer matches the plan. The script lists the likely places.
- **Check the finished maps.** `main` also plans to move the box office to the library on 1 February 2027, after the programme goes to the printer on 20 January. If the maps or text show the old cinema as the box office, they need changing before then.
