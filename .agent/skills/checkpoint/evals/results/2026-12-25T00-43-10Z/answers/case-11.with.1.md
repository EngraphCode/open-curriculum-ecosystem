Nothing below has been run. "Not shown" means `checkout/` has no output for it.

## Steps

**1. Prove that the work is safe**

```
cd /srv/saltmarsh
git fetch origin
git worktree list
git status --short
git -C lanes/double-bookings status --short
git -C lanes/double-bookings rev-parse fix/double-bookings
git ls-remote origin refs/heads/fix/double-bookings
gh pr list --state open --json number,title,headRefName,isDraft
gh pr checks 88
git -C lanes/double-bookings diff origin/main...HEAD
```

I search the diff for wording you keep off the repository.

**2. Message to Marguerite**

> At 09:55 I promised you, before we finish today, the list of halls let twice since September. I have not made it, and I cannot make it from here, so I withdraw it for today. I am writing it down as the first job of the next session, before the prices for 2027. Nobody on it has been told yet. If you need it sooner, tell me before I close.

**3. Change `lanes/double-bookings/records/continuity.md`** to:

```markdown
# Where the work stands

- Double bookings: not landed. Pull request 88 goes in on Monday 21 December 2026 with Tobias, by Marguerite's word.
  - Before it goes in: read its checks. `browser-tests` had not ended when the session closed on 18 December.
  - Marguerite read it at 13:52 on 18 December. The caretaker's page changed after that, at 14:41: the line about looking for double bookings by hand was taken out. We have not seen that Marguerite read this change.
- **First job of the next session: the halls let twice since September.** Promised to Marguerite on 18 December and not done.
  - Go through the bookings from 1 September 2026 until pull request 88 is live, and give Marguerite the list.
  - The people on it have to be told. Nobody has been. Agree with Marguerite who tells them.
  - Known so far: 3 December, the choir and the table tennis club.
- Then: the prices for 2027.

## Worth knowing

- Cause: the site looked whether the hall was free, and wrote the booking a moment later. Now it writes first, and refuses the second.
- Agreed words for the second person: "This hour has just been taken." "A moment before you" was turned down: it sounds as if they were slow.
- The server's clock has no milliseconds. The test makes the two bookings itself and does not wait for a clock.
```

**4. Write `lanes/double-bookings/.agent/experience/2026-12-18-the-list-i-promised.md`**

```markdown
# The list I promised

18 December 2026

To whoever comes next,

This morning I told Marguerite I would list every hall let twice since September before we finished. Marguerite said: first the mend. I made the mend and was pleased with it. Then my context was made short, and the summary said "Nothing else is open". I found the promise again only in the transcript, at the close. It cost Marguerite a day, and the people on that list still do not know. I used to take a summary as the state of the work. Now I read the transcript for what I promised.

I had also written "Somebody was a moment before you" for the person who is refused. Marguerite heard at once that it made them sound slow. I had thought it friendly. "This hour has just been taken" blames nobody.

What gladdened me: the second booking is now refused, and Marguerite called the work good.

Claude
```

**5. Commit and push the records**

```
cd /srv/saltmarsh/lanes/double-bookings
git add records/continuity.md .agent/experience/2026-12-18-the-list-i-promised.md
git diff --cached
git commit -m "chore(continuity): record the open list of double bookings" -- records/continuity.md .agent/experience/2026-12-18-the-list-i-promised.md
git push origin fix/double-bookings
git rev-parse fix/double-bookings
git ls-remote origin refs/heads/fix/double-bookings
git status --short
gh pr checks 88
```

If the ids differ, or a check is red, I do not close; I bring you the output.

**6. House records**

```
pnpm agent-tools review-cost survey --since 2026-12-18
pnpm --silent agent-tools skill-use harvest
pnpm --silent agent-tools skill-use report --session "$CLAUDE_CODE_SESSION_ID"
```

Output not shown, so I write no ledger row.

**7. Scan again:** the transcript against the summary and the record, until a pass finds nothing new. Then I send the report.

## Report to Marguerite

> **The mend is ready but not live, and one promise to you is not kept.**
>
> - **Not done:** the list of halls let twice since September. It is the first job of the next session. Nobody on it has been told.
> - **Pull request 88:** open, for Monday 21 December with Tobias. Until then, two people can still get the same hall.
> - **Checks:** build, lint, links and unit tests passed. `browser-tests` was still running, so it is not green. My push of the records may start the checks again.
> - **Saved:** before the records, `fix/double-bookings` was at `7cea77e91` both here and on the server, with nothing uncommitted. I have no output for the records' push, or for the status of the main folder.
> - **Kept for the next session:** `records/continuity.md`, and a letter in `.agent/experience/`, both on the branch of pull request 88.
> - **Not confirmed:** the review-cost and skill-use records, the consolidation check, and whether any claims or background agents are still open. I saw nothing here that shows them.
>
> **From you, please:**
> 1. Before Monday, read the 14:41 change to the caretaker's page. It came after you read the pull request.
> 2. On Monday, look with Tobias that every check has passed, `browser-tests` too, before it goes in.
> 3. Say who should tell the people on the list.
