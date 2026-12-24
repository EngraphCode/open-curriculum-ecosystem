**1. Files that change** (all in one commit; run `pnpm agent-tools:plans` before it)

- `.agent/plans/tiers/work-plans/no-waiting-1-12.md`: goes away. It is the same job as 08 in other words, and nobody has taken it.
- `.agent/plans/tiers/work-plans/no-waiting-1-08.md`: stays the one job for the evening message, with its `id`, criterion and estimate unchanged. It takes over from 12 the stop condition "a member has given us no address to write to", and its Job now says that the one message names every tool the member has booked for the next day.
- `.agent/plans/tiers/work-plans/no-waiting-1-13.md`: new, from the work plan template, with a fresh UUID as `id`, `number: 13`, `serves: 214fa82d-a8c7-49d5-a026-52095248d139`, `estimate_minutes: 8`, and no `taken_by` yet.
  - **Title:** "A member can book several tools for the same days in one go".
  - **Criterion and proof:** a member can choose several tools and book them all for the same days by sending the form once. The proof is a test, which is written first and fails: one form with three tools puts three bookings in the member's list.
  - **Inputs and writes:** its inputs are `src/bookings/form.ts`, `src/bookings/overlap.ts` and `src/bookings/store.ts`. It writes only `src/bookings/form.ts`, in `tool-library`.
  - **Edge:** one of `kind: interface` to 10 (`2f3e89fd-14ac-4460-a1ad-a76c6ccbbd77`), for the form that both use.
  - **Settled here:** each tool gets an ordinary booking of its own, so that cancelling, adding a day and the message work unchanged. If one tool is taken on those days, nothing is booked and the form names that tool, so that no member gets half of what they need unawares.
  - **When it stops:** if the form cannot make several bookings without a change to the store.
- `.agent/plans/tiers/delivery-plans/no-waiting-1.md`: the `id` of 12 (`6b8de320-374f-4010-aca5-9b56be899294`) comes out of the second stage and out of pull request `#B`, and the `id` of 13 goes into both places. "Settled here" is added, saying that 12 was removed as a duplicate of 08 and that its number is not used again.

**2. Where each job stands**

- 07: in progress with implementer-7, file unchanged. It is past ten minutes, so it finishes what is in hand and I then make a step back.
- 08: open and ready; it is now the only job for the evening message.
- 09: open and ready, unchanged.
- 10: open and ready, unchanged; it shares the form with 13, and neither waits for the other.
- 11: open and ready, unchanged.
- 12: gone, covered by 08.
- 13 (new): open and ready in the second stage and in `#B`; an Implementer can be given it once the commit is in and the check passes.

**3. Reasons**

1. The plan has twelve work plans, which is the strict ceiling. Ended ones count, so a thirteenth cannot simply be added.
2. 08 and 12 are one job: the same evening, bookings, sender and reader. Building both would send each member two messages.
3. I keep 08 because its criterion is the more exact: it gives the hour.
4. 12 is deleted, not closed as stopped, because a closed plan still counts. No work or decision is lost with it.
5. With 12 gone there are eleven, and the new job makes twelve. The plan is now full, so the next request needs another delivery plan or a real saving.
6. The new job belongs here: it is new work on booking, wanted this season, and at eight minutes it is within the ten.
7. It is numbered 13 because a number is a name, and 12 has already meant something else.
8. The all-or-nothing rule is my choice, not the meeting's. If the members want otherwise, change it before 13 is given out.
9. The code is not in this checkout, so the paths come from the other work plans; the Implementer confirms them first.
10. At most four run at once: beside 07, three of 08, 09, 10, 11 and 13 can start now.
