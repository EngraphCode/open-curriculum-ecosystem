**This is carried out in one order.** First, a Reviewer who wrote none of this plan reads jobs 08 and 12 and answers whether 12 is the same job as 08. The changes below are made only on a yes, all in one commit. On a no, no file changes, the new job gets no file, and the question comes back to me.

## 1. Files

All paths are under `.agent/plans/tiers/`.

- **`work-plans/no-waiting-1-12.md`**: goes away. It is deleted, not closed as stopped, because a closed work plan still counts towards the limit of twelve.
- **`work-plans/no-waiting-1-08.md`**: "When it stops" gains the one point that only 12 had: it also stops if a member has given no address to write to. Its criterion, proof and estimate stay as they are.
- **`work-plans/no-waiting-1-13.md`**: new, from the work plan template, titled "A member can book several tools for the same days in one go".
  - **Front matter:** it has a fresh `id`, `number: 13`, `serves: 214fa82d-a8c7-49d5-a026-52095248d139`, `estimate_minutes: 8` and no `taken_by`. It writes `src/bookings/form.ts`, and has one `interface` edge to job 10, which shows that same form at the desk.
  - **Criterion and proof:** a member picks several tools and one set of days, and one sending books them all. The failing test written first shows three tools sent once standing as three bookings in the member's list.
  - **Settled in it:** each tool keeps a booking of its own, so cancelling, adding a day and the evening message work unchanged. If one tool is not free, none is booked and the member is told which.
- **`delivery-plans/no-waiting-1.md`**: the `id` of 12 (`6b8de320-374f-4010-aca5-9b56be899294`) comes out of the second stage and of pull request `#B`, and the `id` of 13 goes into both. A new section, "Settled here", says that 12 was taken out as a repeat of 08, and names the Reviewer who agreed.

`strategic-plans/no-waiting.md` and the files of 07, 09, 10 and 11 do not change. Before the commit, stage everything under `.agent/plans/tiers/`, run `pnpm agent-tools:plans` and mend any error.

## 2. Where each job stands

- **07:** in progress, still with implementer-7, undisturbed.
- **08:** open, and now the only job for the evening message. Give it to nobody until the Reviewer has answered.
- **09:** open, unchanged.
- **10:** open, unchanged. Its Implementer and that of 13 both keep to the form's contract.
- **11:** open, unchanged.
- **12:** held until the Reviewer answers. On a yes it is taken out, not done and not stopped, and its work is done in 08.
- **13 (new):** on a yes, open in the second stage and in `#B`, and an Implementer can take it once the commit is in. Until then it has no file.

## 3. Reasons

1. The plan already has twelve work plans, which is its strict limit, and ended ones count. A thirteenth cannot simply be added, however small.
2. Jobs 08 and 12 are one job in different words: both read tomorrow's bookings each evening and write to the member with the tool's name. Built twice, members would get two messages.
3. A repeated job is taken out before a plan is split, but only when a Reviewer who wrote none of the plan agrees. I cannot give that yes myself.
4. 08 stays because it says when the message goes and that there is only one.
5. The new job belongs here: this plan takes on bookings, and the job is wanted this season. A second delivery plan would have to wait until this one ends.
6. Eight minutes is within the ten allowed, so the job is one work plan. Folding it into another open job would take that one to about sixteen.
7. It takes number 13 because a number is a name: reusing 12 would confuse the two jobs. The plan still holds twelve.
