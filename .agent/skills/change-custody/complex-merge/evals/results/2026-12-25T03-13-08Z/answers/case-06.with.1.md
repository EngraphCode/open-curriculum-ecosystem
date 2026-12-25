The merge is resolved in `repo/`, but nothing has been compiled or tested yet. `merge/commands.sh` does that, then stages the files and stops before the commit.

**What I changed**
- **`CHANGELOG.md`**: I kept all three entries, newest first (14 December, 10 December, 3 November).
- **`src/api/routes.ts`**: I kept both new routes, `/screenings/today` and `/programme/print`.
- **`docs/api.md`**: this file had no conflict. I added a row for `/programme/print`, because our branch never listed it there.

**What I left alone**
- **The curator's order**: `main` now gives films in the order shown, but only for a screening. The films of a strand still come by title. The "A to Z" line in the programme plan and the request to the API people are therefore still right.

**Before you commit**
- **Copy the files**: put the three edited files into your checkout, then run the script from its root. It uses `npx tsc --noEmit` and `npm test`, which are guesses because I couldn't see `package.json`. Replace them if your project uses other commands.
- **Code I couldn't see**: `src/print/` has never been built against `main`'s changes. The script lists any use there of the reordered `filmsOfScreening`, and any mention of the box office, for you to read.

**To check before the programme goes to the printer on 20 January**
- **Box office address**: `main` has a plan to sell tickets at the library from 1 February 2027. That plan covers the web page and the tickets, but not the printed programme. The cover and maps are already drawn, so check that they don't show the old cinema.
- **Captions**: `docs/access.md` says that films with captions are marked in the programme. Our programme plan doesn't mention this.
