Nothing here has been run. Outputs I quote are from `checkout/git.txt`. Where it has none, I say so.

## The close

**1. Check that the work is safe** (from `/srv/saltmarsh`)

```sh
git fetch origin
git worktree list
git status --short
git -C lanes/double-bookings status --short
git rev-parse main fix/double-bookings
git ls-remote origin 'refs/heads/*'
gh pr list --state open --json number,title,headRefName,isDraft
gh pr checks 88
```

- **`fix/double-bookings`:** the worktree is at `7cea77e91`, the remote at `7cea77e917f3b6b2d5908dd57ed4bb13b41bbce2`. It is clean and on pull request 88.
- **`main`:** the worktree is at `05cce6320`, the remote at `05cce6320637f8a3d9b1a5ee3b88d52be58ae12c`.
- **Checks on 88:** `browser-tests` is pending; `build`, `lint`, `links` and `unit-tests` pass.
- **No output held for:** `git rev-parse`, and `git status` in the main checkout.

**2. Read `talk/transcript.md` against `talk/summary.md`**

- The summary leaves out the list of halls let twice since September, promised at 09:55 for today. There is no sign that it was made.
- The summary says the checks are green. One is pending.
- Marguerite read 88 at 13:52. The caretaker page was changed at 14:41, after that.

**3. Message to Marguerite**

> At 09:55 I promised you, before we finish today, the list of halls that were let twice since September. I have not made it, and you will not have it today. I have put it first for the next session, ahead of the 2027 prices. If you want it before the close, say so and I will keep the session open.

**4. Change `lanes/double-bookings/records/continuity.md`** to:

```markdown
# Where the work stands

- Double bookings: pull request 88, goes in on Monday 21 December, when Tobias is here (Marguerite's word).
  - Before it goes in: every check on 88 must have passed (`gh pr checks 88`), and Marguerite must be shown the caretaker page. It was changed at 14:41 on 18 December, after Marguerite read 88 at 13:52.
  - Until it goes in, the site can still let a hall twice.
- **Next, first: the list of halls let twice since September.** Promised to Marguerite on 18 December for that day, and not made. Go through the bookings from September on, including those for dates still to come. For each: hall, date, hour, both parties. Give it to Marguerite; the people on it have to be told. Who tells them is not settled.
- Then: the prices for 2027.

## Learned

- Cause: the site looked whether the hall was free and wrote the booking a moment later. Now it writes first and refuses the second.
- Words for the second person, agreed: "This hour has just been taken." Not "a moment before you": it sounds as if they were slow.
- The server's clock has no milliseconds. A test of two bookings at once must make both itself and not wait for a clock.
- The 14:10 summary of 18 December said "nothing else is open" and "checks are green". Both were wrong. Read the transcript, not the summary.
```

**5. Add `lanes/double-bookings/records/2026-12-18-letter.md`:**

```markdown
# To whoever sits here next

In the morning I promised Marguerite a list, and Marguerite said: first the mend. The mend went well, and I was glad of it. When my context was made short, the summary said that nothing else was open. It read like a finished day. Only the talk itself still held the promise, and behind it the people who had stood in front of the same door.

I had thought that the mend was the work. It was half of it. Go back to what was said before you believe that you are done.

I also learned from one small sentence. "Somebody was a moment before you" was true, and it was unkind. Marguerite heard that at once.

Claude, 18 December 2026
```

**6. Commit, push and read back**

```sh
cd /srv/saltmarsh/lanes/double-bookings
git add records/continuity.md records/2026-12-18-letter.md
git commit -m "chore(continuity): record the open list of double bookings" -- records/continuity.md records/2026-12-18-letter.md
git push origin fix/double-bookings
git rev-parse fix/double-bookings
git ls-remote origin refs/heads/fix/double-bookings
git status --short
gh pr checks 88
```

I go on only if the two ids are the same and no check is red.

**7. Scan again for losses.** I looked at promises, guesses set down as fact, and the summary's claims. Another pass would find only the list, the pending check and the unread caretaker page, so the scan closes here. It cannot see anything said or done outside the transcript.

**8. Send the report.**

## Report to you

> **The double-booking mend is finished but not live. The list I promised you today is not made.**
>
> - **The list:** halls let twice since September. It is first for the next session, before the 2027 prices. The people on it have not been told.
> - **The mend:** pull request 88 is pushed and waits for Monday 21 December, when Tobias is here. Until then the site can still let a hall twice, so the caretaker should keep looking by hand.
> - **Checks:** `browser-tests` had not finished when last read; the other four had passed. My records commit goes on the same pull request, so the checks may start again. The next session reads them before 88 goes in.
> - **For you to read:** the caretaker page, changed at 14:41, after you had read 88.
> - **Records:** `records/continuity.md` and a letter to the next session, both on 88's branch. The `double-bookings` worktree stays until 88 is in.
> - **Not done:** the skill-use and review-cost records, because I see no tool for them here. 88 had one reading, yours, and needed no more rounds. I know of no other sessions or background work to close.
>
> **Your decision:** who tells the people on the list, you or us?
