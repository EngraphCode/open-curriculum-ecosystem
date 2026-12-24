**1. Files** (all under `.agent/plans/tiers/`)

- `work-plans/no-waiting-1-12.md`: goes away. It is the same job as 08 and nobody has taken it. It is in no commit yet, so commit it as it stands before deleting it, so that git keeps it.
- `work-plans/no-waiting-1-08.md`: takes over what only 12 said.
  - `#c1` now asks for one message that names every tool the member has booked for the next day.
  - The proof gains a member with two tools, who gets one message naming both.
  - "When it stops" gains: a member has given no address to write to.
- `work-plans/no-waiting-1-13.md`: new, from the work plan template, titled "A member can book several tools in one go".
  - **Front matter:** `id: c81f4e27-5b39-4d06-9e7a-3af2061bd594`, `number: 13`, `serves: 214fa82d-a8c7-49d5-a026-52095248d139`, `estimate_minutes: 8`, and no `taken_by`. It writes `src/bookings/form.ts` in `tool-library`.
  - **Criterion:** a member can book several tools for the same days in one go; if one is not free, the form names it and books none. **Tests, written first:** two free tools give two bookings in the member's list; one taken tool gives no booking and is named.
  - **Inputs:** the form, `src/bookings/overlap.ts` and `src/bookings/store.ts`.
  - **Edge:** one of `kind: interface` to job 10 (`2f3e89fd-14ac-4460-a1ad-a76c6ccbbd77`), because the desk shows the same form. Neither waits for the other.
  - **When it stops:** it stops if the form cannot save several bookings together.
- `delivery-plans/no-waiting-1.md`: in the second stage and in pull request `#B`, the `id` of 12 (`6b8de320-374f-4010-aca5-9b56be899294`) is replaced by that of 13. Nothing else changes.

**2. Where each job stands**

- 07: in progress with implementer-7, unchanged.
- 08: open and ready, now covering 12 as well.
- 09: open and ready, unchanged.
- 10: open and ready, unchanged; it shares the form with 13.
- 11: open and ready, unchanged.
- 12: gone, merged into 08; it was never started.
- 13 (new): open, in the second stage and pull request `#B`; it can be given to an Implementer now.

**3. Reasons**

1. The plan already has twelve work plans, which is its limit, and ended ones count. A thirteenth could not simply be added.
2. Jobs 08 and 12 are one job in different words: same bookings, same sender, same evening. Doing both would send each member two messages.
3. Removing 12 is therefore right in itself, and it leaves eleven, so the new job makes twelve.
4. I kept 08 because its criterion is more exact: it gives the hour. No promise of 12 is lost.
5. The new job belongs here: this plan takes on bookings. A second delivery plan would wait until this one ends, and the job is wanted this season.
6. Eight minutes is within the ten that a work plan may take, so it needs no split.
7. It is number 13 because a number is a name, and 12 has been used. The count is still twelve.
8. "Books none if one is taken" is my decision, so that a member does not fetch half a set. Change it before the start if the members want otherwise.
9. At most four jobs run at once, so three may start beside 07. Start 13 among them.
10. I have not seen the source code, so the Implementer should confirm that `form.ts` is the only file to change. Run `pnpm agent-tools:plans` before committing the changes.
