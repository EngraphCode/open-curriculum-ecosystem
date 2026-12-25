The files in `repo/` are ready to commit, but nothing has been compiled or tested.

**Conflicts**
- **`CHANGELOG.md`**: I kept all three entries, newest first, so your 10 December entry sits between the two from `main`.
- **`src/api/routes.ts`**: I kept both routes, `/programme/print` and `/screenings/today`.

**Pages that merged cleanly but were no longer true**

On `main`, `GET /strands/:slug/films` now gives the curator's order, except for strands with more than one curator, which still come by title. Two of your pages said that no route gives that order:
- **`docs/plans/printed-programme.md`**: strand pages now print in the curator's order. Only shared strands go by title and carry the "Films are listed from A to Z" line.
- **`docs/requests/curators-order.md`**: it now asks only for what is still missing, both curators' orders for "Night Trains" and "Salt". I retitled it to match and added today's date as the date of the change.

**Before you commit**
- Copy the four changed files into your checkout and run `merge/commands.sh` from its root. It stages them, then lists anything unmerged or unstaged, which should be nothing.
- Run your type check and tests too. They are not in the script because I couldn't see what they are called. `main` changed a lot of code that `src/print/` may rely on.

**Worth checking in code I couldn't see**
- **Film order in print:** if `src/print/` already sorts films by title or prints the A to Z line on every strand page, it no longer matches the plan.
- **Maps:** the plan marks them as done, but `main` now has the box office moving to the library on 1 February 2027. If they show the box office, check the address before the programme goes to the printer on 20 January.

`docs/api.md` doesn't list `/programme/print`. Your branch never added it, so I left that as it is.
