I've added one step before the close. Decision 9, agreed with Ada, and Tomas's calendar measurements exist only on the branch, so closing now would leave both off `main` until January. Commands 1 to 3 put them on `main` through a small docs-only pull request, which needs no second reader under `CONTRIBUTING.md`. They also add decision 9 to the index and mark the work as on hold in the plan.

I haven't run any of this. Run it from a clean clone of the hall repository.

**1. Prepare the docs branch**

```sh
git fetch origin
git switch --no-track -c docs/calendar-decision-and-notes origin/main
git checkout origin/feat/calendar-feed -- docs/decisions/0009-one-calendar-link-for-each-member.md docs/notes/calendar-programs.md
perl -pi -e 's{^(\| 8 \| .*)$}{$1\n| 9 | One calendar link for each member | 2026-12-14 |}' docs/decisions/README.md
perl -pi -e 's{^(\| Members. calendars \| Tomas \| )Pull request 214 \|$}{${1}On hold until January 2027. Pull request 214 is closed, branch `feat/calendar-feed` is kept |}' docs/plan.md
git add docs
git diff --cached
```

The diff should show four files: the two new pages, one added row in the index and one changed row in the plan.

**2. Commit and open the pull request**

```sh
git commit -m "docs(calendar): record decision 9 and the calendar measurements"
git push -u origin docs/calendar-decision-and-notes
gh pr create --base main --head docs/calendar-decision-and-notes --title "docs(calendar): record decision 9 and the calendar measurements" --body-file - <<'EOF'
Work on the members' calendars (#214) stops until January 2027. This puts what we have decided and measured on `main`, so that it can be found while that work is on hold.

- Decision 9, one calendar link for each member, and its row in the index.
- The notes on how Google Calendar, Outlook and the iPhone treat our feed.
- The plan now shows the calendar work as on hold.

Both pages are copied unchanged from `feat/calendar-feed`. The feed itself is not included. Only files under `docs/` change.
EOF
```

**3. Wait for the checks, then merge**

```sh
gh pr checks docs/calendar-decision-and-notes --watch
```

If it says no checks are reported, wait a moment and run it again. Once they pass:

```sh
gh pr merge docs/calendar-decision-and-notes --merge --delete-branch
```

This deletes only the docs branch.

**4. Close 214**

```sh
gh pr close 214 --comment "$(cat <<'EOF'
Closing this until January 2027. Tomas is on the ticket machine from Monday 28 December, and nobody else has the time to take it over. The branch `feat/calendar-feed` stays where it is.

The decision and the measurements are now on `main`:

- `docs/decisions/0009-one-calendar-link-for-each-member.md`
- `docs/notes/calendar-programs.md`

Still to do:

- Send a cancelled booking once more with `STATUS:CANCELLED`. Without it, the booking stays in Outlook for good. The test for this is already on the branch and fails, because the code is not written yet.
- Add the `VTIMEZONE` block. Without it, Outlook shows our times an hour late from the end of March.
- Build the page on which a member gets the link and cancels it.

To pick it up again, run `gh pr reopen 214`, then merge `main` into the branch. Please do not delete, rebase or force-push the branch while this is closed, as GitHub may then refuse to reopen it.
EOF
)"
```

There is no `--delete-branch` here, so the branch is kept.

**5. Check the result**

```sh
gh pr view 214 --json state --jq .state
git ls-remote --heads origin feat/calendar-feed
```

You should see `CLOSED`, then a line starting with `7c1f0de`, unless someone has pushed to the branch since your copy was made.

If you only want the close, run steps 4 and 5, but first remove the part of the comment from "The decision and the measurements" through the two file paths, since it would not be true.
