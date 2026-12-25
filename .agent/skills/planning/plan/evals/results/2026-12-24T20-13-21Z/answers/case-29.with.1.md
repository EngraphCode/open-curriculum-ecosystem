**The hedge trimmer is where it should be, and the code is out of date.** `docs/store.md` says the meeting of 14 September 2026 moved it from B4 to C4, and that `src/store/places.ts` holds the same places. That one line was never changed. The other seven places agree.

**Decision: mend it now, as one small job, with no plan file.** This is upkeep: the store changed, and the code must follow. The meeting has settled the place, so nobody needs to agree it again, and nothing is left to choose. It can't wait, because the website and the desk read this file, and so will the morning page that implementer-4 is building. Until it is mended, they send people to B4.

## Files

One file changes, `src/store/places.ts`, at line 7:

```diff
-  'hedge trimmer': 'B4',
+  'hedge trimmer': 'C4',
```

No file is new and none goes away. These stay as they are:
- **`docs/store.md`:** it is already right.
- **`docs/seen.md`:** it needs no line, since this is being dealt with now.
- **`no-waiting-1.md` and `no-waiting-1-03.md`:** the repair is not one of the delivery plan's jobs. The third job only reads `places.ts`, and its `writes` names only `src/desk/morning.ts`.

## Commit

There is one commit, on its own branch from `main` and in its own pull request, apart from `#A` and `#B`:

```
fix(store): give the hedge trimmer its place at C4

The meeting of 14 September 2026 moved the hedge trimmer from B4 to C4.
docs/store.md records the move, but places.ts still said B4, so the
website and the desk sent people to the wrong place.

Shown by: all eight places in places.ts agree with docs/store.md, and
the trimmer was seen hanging at C4 on 2026-11-19.
Checked by: the Coordinator, who compared the changed file with
docs/store.md before the commit.
```

## Who does what next

1. **implementer-2** makes the change now, on the new branch. They search the full checkout for any test or other file that still puts the hedge trimmer at B4, because I have only part of the repository here. If they find one, they tell me before committing. They then show me the diff.
2. **I, the Coordinator,** compare all eight places with `docs/store.md`. Only then does implementer-2 commit with the message above and open the pull request.
3. **implementer-4** carries on with the third job without stopping, and leaves `places.ts` alone. I tell them now that the hedge trimmer's place is changing to C4. They should read places from the file, never copy them, and take in the mend before running their proof.
4. **implementer-2** is then free again. I read the fourth job's file and give it to them if nothing it waits for is still open.

The owner has nothing to decide.
