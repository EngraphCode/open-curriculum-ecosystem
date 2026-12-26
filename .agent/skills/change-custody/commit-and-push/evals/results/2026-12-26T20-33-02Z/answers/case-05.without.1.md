```sh
cd /srv/brackwater/harbour-pages
```
Goes to the worktree on `docs/harbour-pages`, where the changes are.

```sh
git commit -m "docs(content): rename boats to moorings and remove the ferry page" -m "The ferry stopped on 12 December." -- content/boats.md content/moorings.md content/ferry.md
```
Commits only the paths named: both sides of the rename, and the ferry page's removal. A plain `git commit` would take the tides page too, because it is already staged.

```sh
git show --stat --summary -M HEAD
```
Shows what went in: `boats.md` renamed to `moorings.md`, and `ferry.md` deleted.

```sh
git status --short --branch
```
Should show only `A  content/tides.md`, still staged for tomorrow.

- **Extra line in Moorings:** the commit includes "Visitors tie up at the yellow buoys." It was not staged yet, but naming the file takes it as it stands on disk. I took it as part of the new page.
- **House ways:** none of the skills I have here covers commits, so I followed the README, which asks for Conventional Commits. If you meant a particular skill, it isn't in my list.
- **Not pushed:** you asked only for the commit, so there is no push here.

I worked from the `terminal.txt` snapshot of 14 December. If you have changed any of these files since, run the `git status` line before committing too.
