**Changed file: `.agent/plans/tiers/work-plans/no-waiting-1-03.md`**

After line 17 (`estimate_minutes: 8`), these lines come in, before the closing `---`:

```yaml
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
```

The paragraph under `## Job` (now line 26) will read:

```markdown
Show a field for the day and, beside it, a button with the word "Reserve". The members' meeting of 18 November 2026 chose that word (`docs/meetings/2026-11-18.md`). Show the button only to a member who is signed in. When it is pressed, call `book(tool, member, day)`.
```

There are no new files.

---

**Message to implementer-2**

> Please do two more jobs in the repository `tool-library`, one after the other:
>
> 1. `.agent/plans/tiers/work-plans/no-waiting-1-03.md`: the button for a booking on the page of a tool. It is already entered as taken by you.
> 2. `.agent/plans/tiers/work-plans/no-waiting-1-04.md`: a member sees their own bookings and can take one back. When you start it, enter `taken_by` and `taken_at` in its front matter, as in the third plan.
>
> Read the third plan afresh, because its job changed this morning: the button now says "Reserve", not "Book". Only the word that members see changes. `book(tool, member, day)` and the file names stay as they are.
>
> In each job, write the failing test that the plan names first, and change only the file under `writes`, plus its test. If a job cannot be done within that file, stop that job and tell me what is missing. If the third is the one that stops, go on with the fourth.
>
> When a job is done, enter `closed` in its plan, with the time and `as: done`.
>
> Both jobs belong to pull request #B. Keep them apart from your first two jobs, which are pull request #A and are with the Code Reviewer now. Do not change `src/bookings/book.ts` or `src/bookings/of-the-day.ts` during that review. Open neither pull request until I tell you that its review is over.
>
> After the fourth job, send me the result of the tests for each job, where the changes are (branch and commits), and anything you left undone.

**Message to the Code Reviewer**

> Please review two finished jobs in the repository `tool-library`, before their pull request (#A) opens. implementer-2 did both:
>
> - `.agent/plans/tiers/work-plans/no-waiting-1-01.md`: `book(tool, member, day)` keeps a booking, in `src/bookings/book.ts`.
> - `.agent/plans/tiers/work-plans/no-waiting-1-02.md`: `bookingsOf(day)` gives the list of a day, in `src/bookings/of-the-day.ts`.
>
> The question for each is: does the change do what its criterion asks, and no more? The criterion is `#c1` in each plan, and the test that should prove it is named beneath it. Run those tests.
>
> Change nothing. implementer-2 is now working on the third and fourth jobs, in `src/web/`, which are not part of this review.
>
> Send me, for each job, yes or no to the question, the result of its test, and each fault with its file and line. If you have already reviewed one of these jobs, send me that result and do not review it again; I found no record of a review in the plans.

---

**To you, this evening**

The bookings plan is half done: the first two jobs took 8 and 7 minutes, as estimated. This morning I started the rest:

- **implementer-2** does the last two jobs in turn: the button for a booking, then the page where members see their bookings and take one back. They are estimated at 15 minutes together.
- **The Code Reviewer** checks the first two jobs, which the plan asks for before their pull request opens. The last two get the same check when they are done.

The button will say "Reserve", as the meeting decided. I changed that word in the third job before it started. No other plan names the word on the button.

You wanted bookings on the website before the stocktaking, which the meeting notes put on 12 December.

**One question for you:** should the website refuse bookings for 12 December? The library is closed that day, but nothing in the plan stops a member from picking it. I have not added this to the jobs under way. If you say yes, I will write it as a small extra job.
