**1. Files** (under `.agent/plans/tiers/`)

- `delivery-plans/no-waiting-1.md` **changes.**
  - Job 12's `id` leaves the second stage and pull request `#B`, and the new job's `id` takes its place in both.
  - Criterion `#c3` (nine tools in ten come back on the day they are due) moves out, word for word with its proof. Intent now ends where the tool is fetched, and links to the new plan for the return.
- `delivery-plans/no-waiting-2.md` **is new:** "Tools come back on the day that they are due".
  - It has `state: written` and `place: 2`, and serves and advances the same strategic plan and criterion as the first. It holds the moved criterion and lists job 12 in its one stage and one pull request.
  - An `ordering` edge to `no-waiting-1` holds it until that plan has ended.
- `work-plans/no-waiting-1-13.md` **is new:** "A member can book several tools for the same days in one go".
  - It has `number: 13`, `estimate_minutes: 8` and serves `no-waiting-1`. It writes `src/bookings/form.ts` and has an `interface` edge to job 10, which shows the same form.
  - Its failing test comes first: one sending of the form with three free tools puts three bookings in the member's list. The overlap rule from job 03 still applies to each tool.
- `work-plans/no-waiting-1-12.md` **goes away** under this name, because it is renamed to the next file.
- `work-plans/no-waiting-2-01.md` **is new by that renaming.** It is job 12 with the same `id` and content; only `serves` (now `no-waiting-2`) and `number` (now 1) change.

Before the commit, a Reviewer who neither planned nor built this work reads the split. All these changes then go in one commit, once `pnpm agent-tools:plans` passes.

**2. Where each job stands**

- 07: in progress in `no-waiting-1`, untouched, with `implementer-7`.
- 08: open in `no-waiting-1`, second stage, ready.
- 09: open in `no-waiting-1`, second stage, ready.
- 10: open in `no-waiting-1`, second stage, ready; shares the form with the new job.
- 11: open in `no-waiting-1`, second stage, ready.
- 12: open, now job 01 of `no-waiting-2`; waits until `no-waiting-1` has ended.
- New job: open, job 13 of `no-waiting-1`, second stage, ready once the commit is in. Give it out next; at most four jobs run at once, 07 included.

**3. Reasons**

1. `no-waiting-1` already has twelve jobs. That is the ceiling, and ended jobs count, so a thirteenth cannot simply be added, however short it is.
2. A plan over the ceiling is split by subject. Booking and fetching a tool is one subject; bringing it back is another.
3. Job 12 is the only open job wholly about the return, so it moves together with the criterion it serves.
4. The new job is about booking, so it belongs in `no-waiting-1`. That plan is live, so the job need not wait.
5. In a second plan the new job would wait: only one delivery plan per strategic plan is live, and the first needs a month of bookings measured before it ends.
6. **The cost:** job 12 now has that wait, so the message about returns comes later. Tell the members' meeting.
7. Folding the new job into another would make about sixteen minutes, over the limit of ten for one job.
8. Number 13 is a name, not a count: `no-waiting-1` still lists twelve jobs. Number 12 is not used again.
9. The strategic plan allows three delivery plans and this is the second, so its file does not change.
