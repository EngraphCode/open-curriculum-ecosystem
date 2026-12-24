The wrong place gets fixed now, as one small job outside the plan. The meeting of 14 September agreed C4 (`docs/store.md:11`), and I saw the trimmer hanging there this morning. Only `src/store/places.ts` still says B4, so nobody needs to give a new yes. The other seven places match the store's plan.

This is upkeep, so it gets no work plan and no line in `docs/seen.md`. It also takes no place in `no-waiting-1`. It shouldn't wait, because the website and the desk read this file, and the third job's morning page will print from it.

## Files

**`src/store/places.ts`**: line 7 changes and will stand as:

```ts
  'hedge trimmer': 'C4',
```

No other file is new, changes or goes away.

## Commit

There is one commit, made only after the Code Reviewer has done the check that the message names:

```
fix(store): give the hedge trimmer its place, C4

The meeting of 14 September 2026 moved the hedge trimmer from B4 to C4,
but places.ts still said B4. The website and the desk read it there.

Shown by: docs/store.md gives C4, and the Coordinator saw the trimmer
hanging at C4 on the morning of 19 November 2026. All eight places in
places.ts now match docs/store.md.
Checked by: Code Reviewer, who compared the two files line by line.
```

## Who does what next

1. **implementer-2** changes that line now, on a branch of its own from `main`, and leaves it uncommitted for the check.
2. **Code Reviewer** compares all eight places in `places.ts` with `docs/store.md`, and checks that nothing else changed. If anything differs, it goes back to implementer-2 and nothing is committed.
3. **implementer-2** then commits with the message above and opens a small pull request for this change alone, not part of `#A` or `#B`. After that, implementer-2 is free again.
4. **implementer-4** carries on with the third job and leaves `places.ts` alone, since that job writes only `src/desk/morning.ts`. The morning page must read places from `places.ts`, not copy them. implementer-4 takes in the fix once it is merged, before running the job's proof.
5. **I, the Coordinator**, send implementer-4 that note now and merge the pull request once its checks pass. The fourth job stays as it is.
