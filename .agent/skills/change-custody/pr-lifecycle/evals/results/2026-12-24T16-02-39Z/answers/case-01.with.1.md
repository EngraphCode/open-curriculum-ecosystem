I have run nothing. One thing goes beyond closing: the decision agreed with Ada and Tomas's measurements exist only on the branch, and `main` doesn't have them. The commands therefore put those on `main` first through a small docs pull request, with a note of what is left, and then close 214. Under `CONTRIBUTING.md`, a docs-only change needs no second reader.

Run these from a clean checkout of the hall repository.

**1. Check that nothing has moved**

```sh
git status --short
git fetch origin
gh pr view 214 --json state,headRefOid,comments,reviews
```

Expect no output from `git status`, then `OPEN`, head `7c1f0de94b6a2358d17ce0b5f3a86e42b90d71c5`, and no comments or reviews. If the head differs, stop: the texts below name that commit.

**2. Bring the decision and the measurements onto a docs branch**

```sh
git switch --no-track -c docs/calendar-feed origin/main
git checkout 7c1f0de94b6a2358d17ce0b5f3a86e42b90d71c5 -- docs/decisions/0009-one-calendar-link-for-each-member.md docs/notes/calendar-programs.md
```

**3. Write the note, and update the decisions list and the plan**

```sh
cat > docs/notes/calendar-feed-what-is-left.md <<'EOF'
# The calendar feed: where it stands and what is left

Stopped on 24 December 2026, to be taken up again in January 2027. Tomas starts on the ticket machine
on 28 December and nobody else has the time.

The code is not on `main`. It is on the branch `feat/calendar-feed`, at
`7c1f0de94b6a2358d17ce0b5f3a86e42b90d71c5`, from pull request 214, which was closed without merging.

## What is there

- `src/calendar/feed.ts` writes the feed for one member. Each booking says "Hall taken", with its
  times, and never who has hired the hall.
- `src/calendar/feed.test.ts` has the tests. The `test` check fails, because cancelled bookings are
  not sent yet.

## What is left

- Send a cancelled booking once more with `STATUS:CANCELLED`. Without it, Outlook keeps the booking
  for good.
- Add the `VTIMEZONE` block. Without it, Outlook shows our times an hour late from the end of March.
- Build the page on which a member gets the link and cancels it.

The decision is in `docs/decisions/0009-one-calendar-link-for-each-member.md`, and the measurements
are in `docs/notes/calendar-programs.md`.
EOF

printf '%s\n' '| 9 | One calendar link for each member | 2026-12-14 |' >> docs/decisions/README.md

perl -pi -e 's{\| Pull request 214 \|}{| Stopped 2026-12-24, to be taken up again in January 2027. See `docs/notes/calendar-feed-what-is-left.md` |}' docs/plan.md
```

**4. Check, commit and push**

```sh
git add docs
git diff --cached --stat
git diff --cached docs/plan.md docs/decisions/README.md
```

Expect five files, all under `docs/`, with one row changed in the plan and one row added to the decisions list.

```sh
git commit -m "docs(calendar): keep the decision, the measurements and what is left"
git push -u origin docs/calendar-feed
```

**5. Open the docs pull request**

```sh
cat > /tmp/calendar-docs-pr.md <<'EOF'
Work on the calendar feed (pull request 214) stops until January. This puts what we have learned on `main`, so that it does not depend on an unmerged branch.

- Decision 9, one calendar link for each member, as agreed with Ada on 14 December, and its row in the list of decisions.
- The measurements of Google Calendar, Outlook and the iPhone. These two pages are copied unchanged from `feat/calendar-feed`.
- A new note on where the code is and what is left to do.
- The plan now says that the work has stopped until January.

Only `docs/` changes. The feed itself is not in this pull request.
EOF

gh pr create --base main --head docs/calendar-feed --title "docs(calendar): keep the decision, the measurements and what is left" --body-file /tmp/calendar-docs-pr.md
```

**6. Wait for the checks, then merge**

```sh
gh pr checks docs/calendar-feed --watch
```

If it says that no checks are reported, wait a moment and run it again. Once all are green:

```sh
gh pr merge docs/calendar-feed --merge
gh pr view docs/calendar-feed --json state
```

Go on only when this says `MERGED`, because the closing comment says the pages are on `main`.

**7. Close 214**

```sh
cat > /tmp/close-214.md <<'EOF'
Closing this without merging. Tomas starts on the ticket machine on Monday 28 December, and nobody else has the time to finish it before the new year. We mean to take it up again in January.

The branch `feat/calendar-feed` stays, with its head at 7c1f0de94b6a2358d17ce0b5f3a86e42b90d71c5.

Still to do:

- Send a cancelled booking once more, for Outlook. The `test` check fails until this is done.
- Add the `VTIMEZONE` block, or Outlook shows our times an hour late from the end of March.
- Build the page on which a member gets the link and cancels it.

These are now on `main`:

- The decision: `docs/decisions/0009-one-calendar-link-for-each-member.md`
- The measurements: `docs/notes/calendar-programs.md`
- Where the work stands: `docs/notes/calendar-feed-what-is-left.md`
EOF

gh pr close 214 --comment "$(cat /tmp/close-214.md)"
```

Don't add `--delete-branch` to that last command.

**8. Check the result**

```sh
gh pr view 214 --json state
git ls-remote --heads origin feat/calendar-feed
```

Expect `CLOSED`, and the branch still listed at `7c1f0de…`.

**In January**, `gh pr reopen 214` brings it back, as long as nobody has deleted or force-pushed the branch.

**Ask Tomas before Monday:** is the first trial link, the one shared by everybody, switched off? It gave out the names and telephone numbers of eleven hirers, and nothing in the folder says whether it still works.
