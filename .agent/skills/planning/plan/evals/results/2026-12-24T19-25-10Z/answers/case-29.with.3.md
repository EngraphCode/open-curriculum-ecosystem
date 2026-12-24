The hedge trimmer gets fixed now, as one small commit outside the delivery plan. `docs/store.md` shows that the meeting of 14 September 2026 moved it from B4 to C4, and you saw it hanging at C4. Only `src/store/places.ts` was left behind; its other seven places match the page.

The move is already agreed, so this needs no new yes. It is one line, so it needs no work plan. It is upkeep and takes no place in `no-waiting-1`. It also shouldn't wait: the website and the desk read this file, and job 3 will print places from it each morning.

## Files

**`src/store/places.ts`** changes at line 7, which will stand as:

```ts
  'hedge trimmer': 'C4',
```

No other file is new, changes or goes away:
- **`docs/store.md`** is already right.
- **`docs/seen.md`** gets no line, because the matter is dealt with at once.
- **The delivery plan and `no-waiting-1-03.md`** stay as they are. Job 3 only reads `places.ts`, and its own work is unchanged.

## Commit

There is one commit, holding only that line, in its own pull request and not in `#A` or `#B`:

```
Give the hedge trimmer its agreed place, C4

The meeting of 14 September 2026 moved the hedge trimmer from B4 to C4.
docs/store.md says so, but src/store/places.ts still said B4, so the
website and the desk were given the wrong place.

What shows that it is done: all eight places in src/store/places.ts are
the same as in docs/store.md, and the trimmer was seen hanging at C4 on
2026-11-19.

Changed by implementer-2. Checked by the Coordinator, against
docs/store.md, before the commit.
```

## Who does what next

1. **implementer-2** starts now: changes the line, shows the Coordinator the diff, and does not commit yet.
2. **Coordinator** compares all eight places in the changed file with `docs/store.md`, and checks that nothing else changed. If both hold, they tell implementer-2 to go on.
3. **implementer-2** commits with the message above, opens the pull request, and is free again once it is merged.
4. **implementer-4** carries on with job 3 without stopping. The Coordinator tells them now: "The hedge trimmer's place in `src/store/places.ts` is changing from B4 to C4. Read places from that file, don't copy them, and take in the merged change before you run your proof."

The fourth job stays open, and nothing here changes it.
