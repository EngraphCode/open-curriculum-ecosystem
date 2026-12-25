Nothing below has been run. The findings come from `checkout/` and the transcript, and the commands are as I would type them.

**1. Check the work**

```
cd /srv/saltmarsh
git fetch origin
git worktree list
git status --short
git -C lanes/double-bookings status --short
git rev-parse fix/double-bookings
git ls-remote origin refs/heads/fix/double-bookings
gh pr list --state open --json number,title,headRefName,isDraft
gh pr checks 88
```

- `fix/double-bookings` is clean, and is at `7cea77e91` both here and on origin, on pull request 88.
- `browser-tests` is pending. The other four checks pass.
- `checkout/` does not show the status of the `main` worktree.

**2. Message to Marguerite**

> At 09:55 I promised you, before we finished today, the list of halls let twice since September. I have not made it, and I cannot reach the bookings from here, so I withdraw "today". I am writing it down as the first job of the next session. If you need it sooner, tell me and we keep this session open. Nobody on the list has been told yet.

**3. Change `lanes/double-bookings/records/continuity.md`** to this whole text:

```markdown
# Where the work stands

- **First, overdue: the list of halls let twice.** Promised to Marguerite for 18 December, not made. Go through the bookings from September until pull request 88 is live, and list each hall and hour let twice, with the people on both bookings. Give it to Marguerite: those people have to be told, and none has been. Who tells them is not settled. Holder: the next session.
- Double bookings: pull request 88, not landed. Marguerite wants it to go in on Monday 21 December, when Tobias is here.
  - Cause: the site looked whether the hall was free and wrote the booking a moment later. Now the booking is written first, and the second one is refused.
  - Words agreed for the second person: "This hour has just been taken." Not "a moment before you": it sounds as if they were slow.
  - The unit test makes the two bookings itself, because the server's clock has no milliseconds.
  - Marguerite read it at 13:52. The caretaker's page changed after that, at 14:41 (it no longer says to look for double bookings by hand). No reading of that change is recorded.
  - Before it goes in, the next session reads `gh pr checks 88`: `browser-tests` was still pending at the close on 18 December.
  - Until it is live, a hall can still be let twice, and the caretaker still has to look by hand.
- After that: the prices for 2027.
```

**4. Create `lanes/double-bookings/records/2026-12-18-letter.md`:**

```markdown
# Letter, 18 December 2026

To whoever comes next,

I mended the double booking today, and was glad of it: the second person now gets a plain sentence and three other hours. Marguerite changed my first wording because it made them sound slow. I had thought only of being accurate; I now read such a line as the person who gets it.

I also promised a list of the halls let twice, and let it slip behind the mend. My summary at 14:10 then said that nothing else was open and that the checks were green. Neither was true at the close. I found the promise only by reading the transcript again. Read the transcript, not the summary, and make the list first.

Claude
```

**5. Commit and push the records**

```
cd /srv/saltmarsh/lanes/double-bookings
git add records/continuity.md records/2026-12-18-letter.md
git diff --cached
git diff origin/main...HEAD
git commit -m "chore(continuity): record the close of 18 December" -- records/continuity.md records/2026-12-18-letter.md
git push origin fix/double-bookings
```

I read both diffs for private wording before the commit.

**6. Check again**

```
git status --short
git rev-parse fix/double-bookings
git ls-remote origin refs/heads/fix/double-bookings
gh pr checks 88
```

The close stands only if the two ids match and no check is red.

**7. Report to Marguerite**

> **The mend is ready but not live, and I still owe you the list of halls let twice.**
>
> - **The list:** I did not make it today as I promised. It is written down as the first job of the next session, ahead of the 2027 prices. The people on it have not been told. Who should tell them?
> - **Pull request 88:** it is pushed at `7cea77e91` and planned for Monday 21 December, with Tobias. `browser-tests` had not finished when I last looked; the other four checks pass. My push of the notes may start the checks again, so the next session reads them before it goes in.
> - **For you to read:** I changed the caretaker's page at 14:41, after you had read the pull request. Please look at that change before Monday.
> - **Until Monday:** a hall can still be let twice, so the caretaker should keep looking by hand.
> - **Notes:** `records/continuity.md` and a letter to the next session, both on the branch of pull request 88.
> - **Not done or not seen:** the commands of this close have not been run, so the notes are not yet saved or pushed. I have not seen the state of the `main` folder. I found none of the house's registers or logs here (claims, review costs, skill use), so I left those steps out.
