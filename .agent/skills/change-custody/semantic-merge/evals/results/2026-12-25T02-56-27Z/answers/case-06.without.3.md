The merge is resolved in `repo/` and ready for you to commit. I haven't run any git commands.

- **`notes/field-notes.md`** (the conflict): I kept all four new entries, two from each side, with their text unchanged. They are in date order (12, 14, 17 and 18 December), because the page says "oldest first". The conflict markers are gone.
- **`notes/threads/paused/germination-tests.md`** (no conflict, but broken by the merge): the page now sits in `paused/`, but the line that came from `main` linked to the cupboards comparison with one `../` too few. I corrected that link to `../../../reports/germination/cupboards.md`.

`merge/commands.sh` has the two commands left to run, from the top of `repo/`:

```sh
git add notes/field-notes.md notes/threads/paused/germination-tests.md
git commit --no-edit
```

The `add` needs both files, because git had already staged `germination-tests.md` with the broken link. `reports/germination/cupboards.md` is already staged and needs nothing more. `--no-edit` keeps git's standard merge message; leave it off if you want to write your own.
