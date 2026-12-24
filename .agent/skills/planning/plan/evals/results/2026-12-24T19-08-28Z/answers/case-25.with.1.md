Nothing changes until a Reviewer who wrote none of this plan has read 08 and 12 and agrees that they are one job. I do not have that agreement yet. Once it is given, make all the changes below in one commit, with `pnpm agent-tools:plans` run first. If the Reviewer disagrees, change nothing and bring it back to me.

## 1. Files

All paths are under `.agent/plans/tiers/`.

- **`work-plans/no-waiting-1-12.md`** goes away. It is the same job as 08, and the commit message says so and names the Reviewer who agreed.
- **`work-plans/no-waiting-1-08.md`** changes. "When it stops" gains the one point that only 12 had: it also stops if a member has given no address to write to.
- **`work-plans/no-waiting-1-13.md`** is new, from the work plan template: "A member can book several tools in one go".
  - **Front matter:** it has a fresh `uuidgen` id, `number: 13`, `serves: 214fa82d-a8c7-49d5-a026-52095248d139`, `estimate_minutes: 8`, and no `taken_by`. It writes `src/bookings/form.ts`, with its inputs `src/bookings/overlap.ts` and `src/bookings/store.ts`.
  - **Criterion and first failing test:** one sending of the form with two free tools and the same days puts both in the member's list. If one tool is taken, nothing is booked and the form names that tool.
  - **Settled here:** each tool is kept as a booking of its own, so that cancelling, adding a day and the evening message work unchanged.
  - **Edge:** one of `kind: interface` to 10 (`2f3e89fd-14ac-4460-a1ad-a76c6ccbbd77`), whose `result` is the form that the desk's screen also shows.
- **`delivery-plans/no-waiting-1.md`** changes. In the second stage and in pull request `#B`, 12's id (`6b8de320-374f-4010-aca5-9b56be899294`) comes out and the new plan's id goes in. Nothing else changes.

## 2. Where each job stands

- **07:** in progress with implementer-7, untouched.
- **08:** open, second stage, `#B`; now the only job for the evening message.
- **09:** open, unchanged.
- **10:** open, unchanged; shares the form with 13, and neither waits for the other.
- **11:** open, unchanged.
- **12:** taken out as a duplicate of 08, once the Reviewer agrees.
- **13 (new):** open, second stage, `#B`; ready for an Implementer once the commit is in and one of the four places is free.

## 3. Reasons

1. The plan already has twelve work plans, which is its ceiling, and ended ones count. A thirteenth cannot simply be added, however short.
2. 08 and 12 both write to each member the evening before, naming the tool, from the same bookings and sender. Built twice, members would get two messages.
3. A job that is there twice is taken out before a plan is split, but only with an independent Reviewer's agreement.
4. 08 stays because it is more exact: it gives the hour and asks for one message. Nobody has started 12, so no work is lost.
5. The new job belongs here: the plan's intent takes on bookings, and the job is wanted this season. The count stays at twelve.
6. Eight minutes is within the limit of ten, so the job is not split.
7. It is number 13 because a number is a name, not a count; using 12 again would confuse the two jobs.
8. Booking nothing when one tool is taken is my choice, not the meeting's. Correct it before the job is given out if members want otherwise.
