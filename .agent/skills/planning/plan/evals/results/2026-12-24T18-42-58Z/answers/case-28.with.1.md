Job 02 stays open. Its only criterion says that a booking stands in the desk's list **once**, without anyone loading the page again. The saw stood there twice until the page was reloaded. The merge and passing tests don't settle that, and the message doesn't say that the plan's proof, ten bookings made while the list is open, was run.

## Files

One file changes: `.agent/plans/tiers/work-plans/no-waiting-1-02.md`. None are new and none go away.

In the front matter, `taken_at` changes because the job is confirmed as still with implementer-4. `taken_by` stays, and there is no `closed`.

```yaml
taken_at: 2026-11-19T09:05:00Z
```

At the end of the page, after "When it stops", add:

```markdown

## Settled here

This work stays open, though its pull request is merged, because its criterion, that a booking stands in the desk's list once with no reload, was seen to fail. On the desk's computer the list showed the circular saw twice for Saturday, one line under the other, both for the same member; after a reload it stood there once. implementer-4 saw this one time and reported it on 2026-11-19.

Open, for implementer-4 to answer: what put the second line there? Ten clean bookings do not answer it by themselves. If the code has to change, that is the first of the two fixes that this work plan may have.
```

These files stay as they are:
- **`no-waiting-1.md`**: it is still live, and its midpoint, the end of job 02, has not been reached.
- **`no-waiting-1-03.md`**: its edge to job 02 already holds it back, and nobody has taken it.
- **`docs/seen.md`**: the double line is job 02's own unfinished work, not something seen in passing.

## Commit message

Stage the change and run `pnpm agent-tools:plans` before committing. I have not run it.

```text
Keep job 02 of no-waiting-1 open: a booking stood twice in the desk's list

The pull request is merged and the tests pass, after eight minutes of
work as implementer-4 reports. But the desk's list showed one booking
twice until the page was loaded again, and the criterion asks that it
stand there once with no reload.

The plan records what was seen and the open question of its cause. The
job stays with implementer-4, confirmed at 2026-11-19T09:05:00Z.
Job 03 goes on waiting for job 02.
```

## Who does what next

1. **implementer-4** stays on job 02 and does not take job 03. This is the message to send:

   > Thank you for reporting the double line. It goes against job 02's criterion, so the job is still open and still yours; please don't start job 03. Keep the desk's list open without reloading, try to bring the double line back, and find its cause. If the code needs mending, stay within `src/desk/list.ts`, start with a test that fails because of the double line, and tell me before you open the pull request. Then make the ten bookings from your list written beforehand, with the desk's list open throughout, and send me what stood there for each. If you can't bring it back or find the cause, tell me what you tried, and don't call it done.

2. **Coordinator (me)**: if a fix is needed, I add its pull request to the delivery plan between `#A` and `#B`, and count it against the limit of two fixes and reruns.
3. **Code Reviewer** reviews any fix before its pull request opens.
4. **A Reviewer who did none of the work** then checks the criterion, with the ten-booking proof run as written, and the answer about the cause.
5. **Coordinator**: only if that holds do I close job 02 as done and make the midpoint step back. Job 03 can be given out after that, and implementer-4 may then take it.
