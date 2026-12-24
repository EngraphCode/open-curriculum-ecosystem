The new job can go in only if job 12 comes out first. The plan already has its limit of twelve, counting ended jobs. **Before any file changes, a Reviewer who wrote none of this plan must agree that 08 and 12 are the same job.** I have not found that agreement on record. If the Reviewer says no, change nothing and bring the question back to me.

## 1. Files

All of these go in one commit, after the Reviewer's yes. Stage them, then run `pnpm agent-tools:plans` and mend any error before committing.

- **`.agent/plans/tiers/work-plans/no-waiting-1-12.md`**: goes away. It is deleted, not marked as stopped, because a closed job still counts towards the twelve. The commit message says that 08 does the same job, and names the Reviewer who agreed.
- **`.agent/plans/tiers/work-plans/no-waiting-1-08.md`**: "When it stops" gains the one point that only 12 had: it also stops if a member has given no address to write to. Its criterion, proof and estimate stay as they are.
- **`.agent/plans/tiers/work-plans/no-waiting-1-13.md`**: new, from the work-plan template, with these contents:
  - **Front matter:** title "A member can book several tools in one go", a fresh `id` from `uuidgen`, `number: 13`, `serves: 214fa82d-a8c7-49d5-a026-52095248d139`, `estimate_minutes: 8`, and no `taken_by`.
  - **Criterion:** a member can book several tools for the same days in one go.
  - **Proof first:** a failing test in which one sending of the form with three free tools puts three bookings in the member's list.
  - **Inputs and writes:** it starts from `src/bookings/form.ts`, `src/bookings/overlap.ts` and `src/bookings/store.ts`, and writes only `src/bookings/form.ts`.
  - **Edge:** one of `kind: interface` to job 10 (`2f3e89fd-14ac-4460-a1ad-a76c6ccbbd77`), whose `result` is the booking form that both use. Neither waits for the other.
  - **When it stops:** if the form cannot make more than one booking at a sending.
- **`.agent/plans/tiers/delivery-plans/no-waiting-1.md`**: in the second stage and in pull request `#B`, the `id` of 12 (`6b8de320-374f-4010-aca5-9b56be899294`) is replaced by the new job's `id`. Nothing else changes.

## 2. Where each job then stands

- **07:** in progress with implementer-7, untouched.
- **08:** open and ready; it now covers the evening reminder alone.
- **09:** open and ready, unchanged.
- **10:** open and ready, unchanged.
- **11:** open and ready, unchanged.
- **12:** taken out as a duplicate of 08; it was never started.
- **13 (new), "A member can book several tools in one go":** open and ready, in the second stage and pull request `#B`. An Implementer can be given it once the commit is in and one of the four places is free (07 holds one now).

## 3. Reasons

1. Twelve is a strict ceiling that counts ended jobs, so a thirteenth cannot simply be added, however small or wanted.
2. Jobs 08 and 12 both write to each member the evening before, naming the tool, from the same bookings and sender. Building both would send two messages.
3. The rule is to take out a duplicate first, once an independent Reviewer agrees. That leaves eleven jobs, and the new one makes twelve, so no split is needed.
4. I keep 08 because its criterion is the more exact: six in the evening, and one message.
5. Eight minutes is within the ten allowed, so the new job is one work plan. Folding it into another job would make about sixteen.
6. It belongs in this delivery plan, which takes on bookings. It waits for nothing, as the form and the overlap rule are finished.
7. It is numbered 13 because a number is a name, and reusing 12 would confuse the two jobs.
8. `src/` is not in this copy, so the Implementer confirms the paths before starting.
