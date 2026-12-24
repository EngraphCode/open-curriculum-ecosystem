Nothing needs to go onto `main` first. The decision, the measurements and the list of what is left went in on 21 December with pull request 219. I haven't run any of this. Run the commands from your clone of the repository.

**1. Check that the pull request is still as your folder shows it**

```sh
gh pr view 214 --json state,isDraft,headRefName,headRefOid,comments,reviews
```

Expect `OPEN`, `feat/calendar-feed`, and head `7c1f0de94b6a2358d17ce0b5f3a86e42b90d71c5`, with no comments or reviews. If the head is different, someone has pushed since: check what changed and correct the commit and the state of the work in the comment before you go on.

**2. Close it with the comment**

```sh
gh pr close 214 --comment "$(cat <<'EOF'
Closing this without merging. Tomas starts on the ticket machine in the foyer on Monday 28 December, and nobody else has the time to finish this before the new year. We mean to pick it up again in January.

The branch `feat/calendar-feed` stays where it is, so please do not delete it. Its head is 7c1f0de94b6a2358d17ce0b5f3a86e42b90d71c5.

**What is there:** the feed itself, in `src/calendar/feed.ts`, and its tests. The `test` check fails: the feed does not send cancelled bookings yet, and the test for them fails.

**What is left:**

- Send a cancelled booking once more, with `STATUS:CANCELLED`. Without that, it stays in Outlook for good.
- Add the `VTIMEZONE` block. Without it, Outlook shows our times an hour late from the end of March.
- Build the page on which a member gets the link and cancels it.

**What to read first, all on `main`:**

- `docs/decisions/0009-one-calendar-link-for-each-member.md`: why each member gets a link of their own, and why the feed never says who has hired the hall.
- `docs/notes/calendar-programs.md`: what Google Calendar, Outlook and the iPhone do with the feed.
- `docs/plan.md`: where the work stands.

To carry on, reopen this pull request and bring the branch up to date with `main`.
EOF
)"
```

Leave out `--delete-branch`. Without it, `gh pr close` does not touch the branch.

**3. Check that it is closed and the branch is still there**

```sh
gh pr view 214 --json state,closedAt
git ls-remote --heads origin feat/calendar-feed
```

Expect `CLOSED`, and one line with the same commit as in step 1. If the second command prints nothing, the branch is gone. Restore it with the "Restore branch" button on the pull request page.

**In January, to pick it up again**

```sh
gh pr reopen 214
gh pr checkout 214
git fetch origin
git merge origin/main
git push
```

Until then, don't delete, rebase or force-push the branch, because GitHub may then refuse to reopen the pull request. The plan on `main` has no name or date for the January work, so nothing there will remind you of it.
