**First: the files**

Before any file changes, a Reviewer who wrote none of this plan reads 08 and 12 side by side and says whether they are the same job. If they agree, make the changes below in one commit. If they do not, change nothing and bring it back to me, because the plan would then have to be split.

- `.agent/plans/tiers/work-plans/no-waiting-1-12.md`: goes away. It is the same job as 08 in other words. The commit message says so and names the Reviewer who agreed.
- `.agent/plans/tiers/work-plans/no-waiting-1-08.md`: "When it stops" gains the one thing that only 12 said, that the work also stops if a member has given no address to write to. Its criterion, proof and estimate stay as they are.
- `.agent/plans/tiers/work-plans/no-waiting-1-13.md`: new, from the work plan template, with a fresh `id`, `number: 13`, `serves: 214fa82d-a8c7-49d5-a026-52095248d139` and `estimate_minutes: 8`.
  - **Title:** "A member can book several tools for the same days in one go".
  - **Criterion:** one sending of the form books every chosen tool for the same days. If any of them is not free, nothing is booked and the member is told which one.
  - **Proofs:** two tests, written first and failing: three free tools give three bookings, and one taken tool among three gives none.
  - **Settled here:** each tool still gets a booking of its own in the store, so the lists, cancelling, adding a day and the message work as they do now.
  - **Inputs and writes:** the inputs are `src/bookings/form.ts`, `src/bookings/overlap.ts` and `src/bookings/store.ts`. It writes `src/bookings/form.ts`; the Implementer confirms before starting that no other file must change.
  - **Edges:** one, of `kind: interface`, to 10 (`2f3e89fd-14ac-4460-a1ad-a76c6ccbbd77`), whose `result` is the form that both use.
- `.agent/plans/tiers/delivery-plans/no-waiting-1.md`: the `id` of 12 comes out of the second stage and out of pull request `#B`, and the `id` of 13 goes into both places. Nothing else in it changes.

Stage these changes together and run `pnpm agent-tools:plans` before the commit. Mend any error it prints.

**Second: where each job stands**

- 07: in progress with implementer-7, untouched.
- 08: open, and now the only job for the evening message.
- 09: open, unchanged.
- 10: open, unchanged; it shares the form with 13, and neither waits for the other.
- 11: open, unchanged.
- 12: taken out as a duplicate of 08, once the Reviewer agrees.
- 13 (new): open, in the second stage and pull request `#B`. It can be given to an Implementer once the commit is in and one of the four places is free.

**Third: my reasons**

1. The plan already has twelve work plans, its strict ceiling, and ended ones count. Eight minutes does not change that.
2. 08 and 12 both write to each member the evening before, from the same bookings and through the same sender. Built twice, members would get two messages.
3. A job that is there twice comes out before a plan is split, and a Reviewer who wrote none of the plan must agree. That leaves twelve, so no split is needed.
4. I keep 08 because its title says what it does and its criterion gives the hour. 12 has not been started, so no work is lost.
5. The new job belongs here: this plan takes on bookings, and eight minutes is within the ten for a work plan. It is not folded into another job, which would hide its size.
6. It is number 13, not 12, so that no old mention of 12 points to the wrong job.
7. "All or nothing" when a tool is taken is my choice, as the meeting did not say. Tell the members of it, and that 12 has gone into 08.
