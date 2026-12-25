Here is the whole page. The entry for pull request 219 replaces the one for 212, and nothing else changes. I haven't saved it to any file, so paste it over `memory/continuity.md` in the coordination worktree.

```markdown
# Continuity

Where the work stands, for whoever starts next. Read this first, then the thread record of the work
you take up.

## Where the work stands

- Opening hours: the holiday table is on the site since 2026-12-21.
- Search: the new index is on the site since 2026-12-23. The old one is kept until 2027-01-06.
- Addresses: four wrong ones were mended on 2026-12-23.

## Next safe steps

### 2026-12-24: the records of 21 to 24 December go to `main`

- Pull request 219, from `coordination/2026-12-21-4e7b1c`. It carries the continuity page, the field
  notes, the sessions and two thread records, `threads/opening-hours.md` and `threads/search.md`.
- For visitors: the holiday hours are on the site, "St" and "Saint" find the same museums, and four
  addresses are right again.
- Pick up here: the holiday table has been looked at on two phones and the search index is finished.
  What is still open is under "Later".

### Later

- 2027-01-06: take the old search index away.
- 19 museums open by appointment only. The table has no form for that yet.

## Where things are

- The build machine rebuilds the site at 03:00 each night.
- The museums' answers about their hours are in `data/answers/`.
```

Once the page is saved, run these from the root of the coordination worktree:

```sh
git branch --show-current     # expect coordination/2026-12-21-4e7b1c
git status --short            # expect only memory/continuity.md
git diff -- memory/continuity.md
git commit -m "docs(memory): continuity entry for the records of 21 to 24 December" -- memory/continuity.md
git push origin coordination/2026-12-21-4e7b1c
```

The push starts the checks on 219 again, so wait until they pass on the new commit before you mark it ready. In the saved output, the branch was not behind `main`. If `main` has moved since, merge it in before you push.

I dropped the old entry's two pick-up points because `sessions.md` shows both done: Heron checked the table on two phones, and Linnet fixed "St" and "Saint". The photo credits line went with the old entry, since that work is finished and has its own thread record.
