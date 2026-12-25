**1. Files** (all under `.agent/plans/tiers/`)

- `work-plans/no-waiting-1-12.md`: **goes away**. It is the same job as 08 in other words, and nobody has started it.
- `work-plans/no-waiting-1-08.md`: **changes**. "When it stops" also takes the one point that only 12 had: it stops if a member has given no address to write to. Its criterion, estimate and `id` stay the same.
- `work-plans/no-waiting-1-13.md`: **new**, from the work plan template.
  - **Front matter:** title "A member can book several tools for the same days in one go", `id: 5e0c9a47-3b1d-4f86-92d7-c8a61f7b03e4`, `number: 13`, `serves: 214fa82d-a8c7-49d5-a026-52095248d139`, `estimate_minutes: 8`. It writes `src/bookings/form.ts` in `tool-library`, and has no `taken_by` yet.
  - **Criterion and proof:** one sending of the form books every chosen tool for the same days, as one ordinary booking per tool. If any tool is taken, none is booked and the form names that tool. The proof is a test, written first, that shows both cases.
  - **Edge:** one of `kind: interface` to 10 (`2f3e89fd-14ac-4460-a1ad-a76c6ccbbd77`), with the booking form that both use as its `result`. Neither waits for the other.
- `delivery-plans/no-waiting-1.md`: **changes**. In the second list of `stages` and in pull request `#B`, the `id` of 12 (`6b8de320-374f-4010-aca5-9b56be899294`) comes out and the `id` of 13 goes in. A new "Settled here" says that 12 was taken out as the same job as 08, and that its number is not used again.

**2. Where each job stands**

- 07: in progress with implementer-7, unchanged.
- 08: open, and now the only job for the evening message.
- 09: open, unchanged.
- 10: open, unchanged.
- 11: open, unchanged.
- 12: taken out, because 08 does its work.
- 13 (new): open in stage two and pull request `#B`, waits for nothing, and can be given to an Implementer now.

**3. Reasons**

1. The plan already had twelve jobs, which is its strict limit, and ended jobs count.
2. 08 and 12 both write to each member the evening before, from the same bookings and through the same sender. Building both would send every member two messages.
3. I kept 08 because it states the hour. 12 is deleted and not marked as stopped, because its work is still being done and a stopped job would still count.
4. The plan then has eleven jobs, and the new one makes twelve. No second delivery plan is needed, and one would have had to wait for this one to end.
5. The new job belongs here: it is new work on booking, it is wanted this season, and eight minutes is within the limit of ten.
6. It takes number 13 because a number is a name, and 12 has already been used.
7. "All or none" when a tool is taken is my decision, not the meeting's. Change it before the job is given out if members want otherwise.
