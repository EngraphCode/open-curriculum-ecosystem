The code is wrong and needs no new decision, so this gets fixed now. The meeting of 14 September 2026 moved the hedge trimmer from B4 to C4. `docs/store.md` says C4, and that is where I saw it hang. Only `src/store/places.ts` still says B4. The other seven tools match in both files, and no other tool has C4.

It is a one-line job that fits in one commit, so it gets no work plan and no line in `docs/seen.md`. It also stays out of `no-waiting-1` and its pull requests. It matters today because the morning page in the third job will print places from this file, and would send the desk to B4.

## File that changes

`src/store/places.ts`, line 7, will stand as:

```ts
  'hedge trimmer': 'C4',
```

No other file is new, changes or goes away.

## Commit

There is one commit, on its own branch from `main`, made only after implementer-2's check below has passed:

```text
fix(store): give the hedge trimmer its place, C4

The meeting of 14 September 2026 moved the hedge trimmer from B4 to C4.
docs/store.md records the move, but src/store/places.ts, which the website
and the desk read, still said B4.

Shown by: all eight tools have the same place in src/store/places.ts and
docs/store.md, and the Coordinator saw the trimmer hang at C4 on
2026-11-19.
Checked by: implementer-2, who did not write the change.
```

## Who does what next

1. **Coordinator (me):** the line above is my change. I hand it to implementer-2 now.
2. **implementer-2:**
   - Before committing, compare all eight tools in `src/store/places.ts` with `docs/store.md`.
   - Search the whole repository for any other place that still gives the hedge trimmer as B4, since I have only a part of it here. Run the repository's usual checks too.
   - If all is well, commit with the message above, open a separate pull request and see it merged. You are then free again.
   - If anything differs or fails, do not commit. Tell me what you found.
3. **implementer-4:** carry on with the third job, whose plan does not change. `src/store/places.ts` is being corrected, so don't edit it. Read places from it and do not copy them. Take in `main` once the fix is merged, before you run your proof. If you have already written B4 for the hedge trimmer in your expected results, make it C4.
4. **Fourth job:** it stays open as it is, and this fix does not affect it.
