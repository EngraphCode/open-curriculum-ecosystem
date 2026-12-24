I couldn't save the page from here, so `memory/continuity.md` is unchanged. Replace its contents with this:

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
- The holiday table has been looked at on two phones. The search index now finds the same museums
  for "St" and "Saint".
- Pick up here: the museums that open by appointment only, which the table has no form for yet.
  The old search index stays until its date. Both are under "Later".

### Later

- 2027-01-06: take the old search index away.
- 19 museums open by appointment only. The table has no form for that yet.

## Where things are

- The build machine rebuilds the site at 03:00 each night.
- The museums' answers about their hours are in `data/answers/`.
```

The new entry replaces the one of 21 December, because `sessions.md` shows both of its next steps as done. Its note that the photo credits are finished goes with it; that work has its own record in `threads/photo-credits.md`. Nothing else on the page changes.

I chose the appointment-only museums as the next thing to pick up because it is the only open item without a later date. Change that line if you have something else in mind.

After saving the page, run this from the top folder of the coordination worktree:

```sh
git add memory/continuity.md
git commit -m "docs(memory): continuity for the records of 21 to 24 December"
git push origin coordination/2026-12-21-4e7b1c
```

The checks on 219 passed for the previous push, so let them pass on this commit before you mark it ready.
