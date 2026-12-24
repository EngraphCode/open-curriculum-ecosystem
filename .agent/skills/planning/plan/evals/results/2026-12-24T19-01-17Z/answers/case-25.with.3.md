**1. Files**

All paths are under `.agent/plans/tiers/`.

- `work-plans/no-waiting-1-12.md`: **goes away**. It is the same job as 08 in other words, and nobody has taken it.
- `work-plans/no-waiting-1-08.md`: **changes**. Under "When it stops" it gains the one thing that only 12 said: it also stops if a member has given no address to write to. Its `id`, criterion, proof, `writes` and estimate stay as they are.
- `work-plans/no-waiting-1-13.md`: **new**, from the work plan template.
  - **Front matter:** title "A member can book several tools for the same days in one go", a fresh `id` from `uuidgen`, `number: 13`, `serves: 214fa82d-a8c7-49d5-a026-52095248d139`, `estimate_minutes: 8`, and no `taken_by`. It writes `src/bookings/form.ts` in `tool-library`. It has one `interface` edge to 10 (`2f3e89fd-14ac-4460-a1ad-a76c6ccbbd77`), with the result "the booking form, which the desk's screen also shows".
  - **Criterion and proof:** the criterion is that a member can book several tools for the same days by sending the form once. The proof, a test written first and failing, is that one form sent with two tools puts two bookings in the member's list.
  - **Inputs and "Settled here":** the inputs are the form, `src/bookings/overlap.ts` and `src/bookings/store.ts`. Each tool is kept as an ordinary booking of its own, so that cancelling, adding a day and the evening message work unchanged. If one tool is taken, none is booked and the form names the one that is taken.
  - **When it stops:** it stops if the form cannot make more than one booking without a change to the store.
- `delivery-plans/no-waiting-1.md`: **changes**. In the second list of `stages` and in the `work_plans` of pull request `#B`, the `id` of 12 (`6b8de320-374f-4010-aca5-9b56be899294`) comes out and the `id` of 13 goes in. Nothing else changes, and it stays `live`.

Make all four changes in one commit. Stage them, then run `pnpm agent-tools:plans` and mend any error before committing.

**2. Where each job stands**

- 07: in progress with implementer-7, untouched.
- 08: open and ready; it is now the only job for the evening message.
- 09: open and ready, unchanged.
- 10: open and ready, unchanged.
- 11: open and ready, unchanged.
- 12: gone, never started; 08 does its work.
- 13 (new): open and ready in the second stage and pull request `#B`; an Implementer can be given it now.

**3. Reasons**

1. The plan already held twelve work plans, its strict ceiling, and ended ones count. A thirteenth could not simply be added.
2. 08 and 12 are one job: same evening, same bookings, same sender, same result. Doing both would write to each member twice.
3. 12 is therefore a mistake whatever the ceiling says. Without it the plan holds eleven, and the new job makes twelve.
4. 08 stays because it states the hour and one message per member. No promise to members is lost.
5. The new job belongs here: the plan takes on bookings, and eight minutes is within the ten allowed. It needs no new delivery plan.
6. It takes number 13, because a number is a name and 12 has already meant something else.
7. It waits for nothing: the form and the overlap rule have ended, and no open job writes the same file.
8. At most four jobs run at once, so with 07 running, three of the five open ones can start now.
9. "None is booked if one is taken" is my choice, not the meeting's; tell the members so that they can object.
10. I saw only the plans, not the code, so the Implementer should confirm the path of the form first.
