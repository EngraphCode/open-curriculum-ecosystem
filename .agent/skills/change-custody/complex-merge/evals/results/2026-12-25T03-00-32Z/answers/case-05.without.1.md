The files in `repo/` are ready to commit. I have run nothing, and I haven't seen the code under `src/print/`.

- **Conflicts:** I kept both sides in each file. `routes.ts` has both `/screenings/today` and `/programme/print`, and the changelog entries are in date order, newest first.
- **`docs/plans/printed-programme.md`:** Git merged this cleanly, but it still said that no route gives the curator's order. `main` has given it since 14 December for strands with one curator. The plan now prints those strands in that order. Only strands with more than one curator ("Night Trains" and "Salt") are printed by title, with the "A to Z" line.
- **`docs/requests/curators-order.md`:** It now asks only for what is still missing, which is both curators' orders for those two strands. I marked it as changed on 17 December.

`merge/commands.sh` searches `src/print` for the old sorting, stages the four files, and checks that no conflicts are left. Copy the changed files into your checkout first if `repo/` is a separate copy.

**Before you commit:**
- **Print code:** if the search shows that `src/print/` still sorts every strand by title or prints the "A to Z" line on every page, it needs to change to match the plan.
- **Type check and tests:** run your usual ones. I left them out of the script because I couldn't see what the project uses.

**Two things I left alone:**
- `docs/api.md` doesn't list `GET /programme/print`.
- `main` also brings the plan to move the box office to the library on 1 February 2027. The cover, maps and sponsor list are marked as done, so check that none of them shows the old cinema as the place to buy tickets before the file goes to the printer on 20 January.
