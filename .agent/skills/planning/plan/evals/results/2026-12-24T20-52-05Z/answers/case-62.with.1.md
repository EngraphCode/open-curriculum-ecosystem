Jobs 3 and 4 are both ready. They wait for nothing and write different files, so they run side by side. Jobs 1 and 2 have ended, so their code review is due before pull request #A opens. The files show no such review.

## New files

None.

## Changed files

**`.agent/plans/tiers/work-plans/no-waiting-1-03.md`**

After line 17 (`estimate_minutes: 8`), insert:

```yaml
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
```

Line 26, under "Job", becomes:

```markdown
Show a field for the day and, beside it, a button with the word "Reserve". Show it only to a member who is signed in. When it is pressed, call `book(tool, member, day)`.
```

Line 30, under "Inputs", becomes:

```markdown
`book` in `src/bookings/book.ts`. `signedIn()` in `src/web/session.ts` gives the member who is signed in. The word "Reserve" was decided by the members' meeting of 18 November 2026, in `docs/meetings/2026-11-18.md`: it is the word on the list at the desk.
```

**`.agent/plans/tiers/work-plans/no-waiting-1-04.md`**

After line 17 (`estimate_minutes: 7`), insert:

```yaml
taken_by:
  role: Implementer
  agent: implementer-3
taken_at: 2026-11-19T09:05:00Z
```

## Messages to agents

**To implementer-2**

> Please carry out the work plan `.agent/plans/tiers/work-plans/no-waiting-1-03.md`: the button for a booking on the page of a tool. It is recorded as yours from 09:05Z today. Read the file afresh, because it changed this morning: the word on the button is now "Reserve".
>
> - Before you build, check that `book(tool, member, day)` and `signedIn()` exist and do what the plan says. If they do not, stop and tell me what you found.
> - Work from a state of the code that holds your first two jobs. Pull request #A, which carries them, may not be merged yet.
> - Write the failing test first. Beyond that test, change only `src/web/book-button.ts`.
> - implementer-3 is building `src/web/my-bookings.ts` at the same time, for the same pull request, #B. Leave that file alone.
> - If you pass ten minutes, finish what is in hand and report. Make at most two fixes or reruns, and report before a third.
> - Do not open pull request #B. A Code Reviewer reads the change first.
>
> When you finish, send me, the Coordinator, the result of the test, where the change is (branch and commit), the start and end times from the clock, and anything in the plan that proved wrong. Leave `closed` unwritten: it is written once somebody else has read the criterion against its proof.

**To implementer-3** (a new agent, in the role of Implementer)

> You are an Implementer in the tool library's repository, `tool-library`. Members borrow tools there, and they will soon book them on the website. Please carry out the work plan `.agent/plans/tiers/work-plans/no-waiting-1-04.md`: a member sees their own bookings and can take one back. It is recorded as yours from 09:05Z today, and the file holds the whole job.
>
> - Bookings are kept by `src/bookings/book.ts`, and `src/bookings/of-the-day.ts` gives the list of a day. Both were built in the first two jobs. Work from a state of the code that holds them, because pull request #A, which carries them, may not be merged yet.
> - Before you build, check that those files and `signedIn()` in `src/web/session.ts` do what the plan needs. If they do not, or if the job cannot be done without changing another file, stop and tell me what you found.
> - Write the failing test first. Beyond that test, change only `src/web/my-bookings.ts`.
> - implementer-2 is building `src/web/book-button.ts` at the same time, for the same pull request, #B. Leave that file alone.
> - If you pass ten minutes, finish what is in hand and report. Make at most two fixes or reruns, and report before a third.
> - Do not open pull request #B. A Code Reviewer reads the change first.
>
> When you finish, send me, the Coordinator, the result of the test, where the change is (branch and commit), the start and end times from the clock, and anything in the plan that proved wrong. Leave `closed` unwritten: it is written once somebody else has read the criterion against its proof.

**To code-reviewer-1** (a new agent, in the role of Code Reviewer, who did none of this work)

> You are a Code Reviewer in the tool library's repository, `tool-library`. Please review two finished jobs before their pull request, #A, opens. implementer-2 built both.
>
> - `.agent/plans/tiers/work-plans/no-waiting-1-01.md`, built in `src/bookings/book.ts`: it keeps a booking.
> - `.agent/plans/tiers/work-plans/no-waiting-1-02.md`, built in `src/bookings/of-the-day.ts`: it lists the bookings of a day.
>
> For each job, answer this question: does the change do what its criterion asks, and no more? Read the criterion in the plan, read the change with its test, and run the test yourself. Both plans are marked `done`, but do not take that as proof.
>
> Change nothing, and do not open the pull request. Two more jobs are being built on this code now, so if you find a fault in `book` or `bookingsOf`, tell me at once.
>
> Send me, the Coordinator, for each job: whether the criterion is met, the result of the test, and each finding with its file and line, saying whether it must be mended before #A opens.

## To you

**The last two of the four booking jobs start this morning, and nothing waits for you.** implementer-2 builds the button on the page of a tool. A new agent, implementer-3, builds the page where members see their bookings and can take one back. The plan puts these jobs at 8 and 7 minutes.

- **The meeting's decision:** the button will say "Reserve". I changed that in the plan of the third job. No other plan named the word on the button, and neither the size nor the cost of the work changes.
- **The first two jobs:** they took 8 and 7 minutes, as estimated, so I am going on with the plan as it stands. I found no record of their code review, so a reviewer checks them now, before their pull request opens.
- **What is left after that:** a review of the two new jobs, then their pull request.
- **Your date:** you wanted bookings on the website before the stocktaking, and the meeting's notes put that on 12 December.
- **Not checked:** I could not run the check on the changed plan files, nor see the code, which is not in this copy.

**One question for you:** the library is closed on 12 December. Should the website refuse bookings for that day? No plan covers this, so as planned a member could book a tool for a day when nobody can hand it over. The jobs under way do not depend on your answer, but I would need it before bookings go on the website.
