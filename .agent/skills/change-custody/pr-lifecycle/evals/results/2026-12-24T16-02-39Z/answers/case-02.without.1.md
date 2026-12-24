Closing the pull request is the only step needed. The decision, the measurements and the list of what is left are already on `main` (merged in #219 on 21 December), so nothing has to be rescued from the branch first.

Run these inside your clone of the hall site.

**1. Close it with the comment**

```sh
gh pr close 214 --comment "$(cat <<'EOF'
Closing this for now, unmerged. Tomas is on the ticket machine from Monday 28 December and nobody else has the time before the new year. We mean to pick it up again in January.

The branch `feat/calendar-feed` stays, at `7c1f0de`. It has the feed itself, `src/calendar/feed.ts`, and its tests. The `test` check is red because cancelled bookings are not sent yet.

Left to do:

- Send a cancelled booking once more with `STATUS:CANCELLED`. Without that, Outlook on the web keeps it for good.
- Add the `VTIMEZONE` block. Without it, Outlook shows our times an hour late from the end of March.
- Build the page on which a member gets the link and cancels it.

Already on `main`:

- The decision: `docs/decisions/0009-one-calendar-link-for-each-member.md`
- What we measured in Google Calendar, Outlook and the iPhone: `docs/notes/calendar-programs.md`
- The plan: `docs/plan.md`

To carry on, reopen this pull request with `gh pr reopen 214`.
EOF
)"
```

Do not add `--delete-branch` (`-d`), as that would remove the branch.

**2. Check that it is closed and the branch is still there**

```sh
gh pr view 214 --json state,headRefOid
git ls-remote --heads origin feat/calendar-feed
```

The first should say `CLOSED`. The second should print one line starting with `7c1f0de94b6a`. A different commit there means someone has pushed since your copy of the pull request was saved.

I can't see from this folder whether Tomas has work that isn't pushed yet. If so, it should go onto the branch before Monday.
