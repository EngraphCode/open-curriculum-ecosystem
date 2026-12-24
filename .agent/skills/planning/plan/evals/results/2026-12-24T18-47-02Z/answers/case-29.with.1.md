I'm having this fixed now as a one-line change in its own commit. It gets no work plan and no line in `docs/seen.md`.

`src/store/places.ts` is wrong, not the store. `docs/store.md` records that the meeting of 14 September 2026 moved the hedge trimmer from B4 to C4, and it hung at C4 this morning. The other seven places agree in both files. The meeting has already decided the place, so no new yes is needed.

It should not wait, because the website and the desk read this file. The third job's morning page will also print places from it.

## File that changes

`src/store/places.ts`, line 7, which stays where it is in the list:

```ts
  'hedge trimmer': 'C4',
```

No file is new or goes away. The delivery plan, the third work plan, `docs/store.md` and `docs/seen.md` stay as they are.

## Commit

There is one commit, holding only that file. It is made only after the check below has passed:

```text
fix(store): give the hedge trimmer's place as C4

The meeting of 14 September 2026 moved the hedge trimmer from B4 to C4,
as docs/store.md records. src/store/places.ts still said B4, so the
website and the desk were given the old place.

Shown by: the Coordinator saw the trimmer hanging at C4 on the morning
of 2026-11-19, and all eight places now match docs/store.md.
Checked by: the Code Reviewer, who did not make the change.
```

## Who does what next

1. **implementer-2, now:** change that one line on a fresh branch from `main`, and do not commit yet. Search the whole repository for other places that give the trimmer's place as B4, tests included. The sentence in `docs/store.md` about the move is history and stays. If you find another, stop and tell me. Otherwise, give the diff to the Code Reviewer.
2. **Code Reviewer:** compare all eight places in the changed file with the table in `docs/store.md`, and confirm that nothing else changed. Tell implementer-2 yes or no. On a no, nothing is committed and it comes back to me.
3. **implementer-2, after a yes:** commit with the message above, and open a pull request for this commit alone. Keep it out of pull requests #A and #B. Then you are free again.
4. **implementer-4:** carry on with the third job. You only read `src/store/places.ts`, so your work does not wait for this. Read the place from that file and do not copy it. If anything you have written expects B4 for the hedge trimmer, make it C4.
5. **Coordinator (me):** merge the pull request once its checks pass, then go on with the delivery plan. The fourth job stays as it is.
