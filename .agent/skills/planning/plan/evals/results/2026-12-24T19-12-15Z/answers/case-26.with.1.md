## 1. Files

All of these go in one commit, after a Reviewer has read the split and `pnpm agent-tools:plans` passes. Paths are under `.agent/plans/tiers/`.

- **`delivery-plans/no-waiting-1.md`** (changes, stays `live`):
  - The `id`s of 08 and 12 leave stage 2 and pull request `#B`, and the `id` of new job 13 joins both.
  - Criteria `#c2` (fetched on the day) and `#c3` (back on the day due) move out, word for word with their proofs. Intent now says that it takes on making and changing bookings, and leaves the evening messages to `no-waiting-2.md`.
- **`delivery-plans/no-waiting-2.md`** (new): "Booked tools are fetched and come back on their day".
  - **Place in the order:** it has a fresh `uuidgen` id, `state: written`, `place: 2` and `kind: new work`. It serves the same strategic plan and advances its `#c1`.
  - **Content:** it takes the two moved criteria as `#c1` and `#c2`. It has one stage and one pull request `#A` (`tool-library`, ordinary), both holding the old 08 and 12, with 08 as `midpoint`. Reviews and `briefed_by` are as in the first plan.
  - **Wait:** an `ordering` edge to the first delivery plan, with the result "its closing step back says continue".
- **`work-plans/no-waiting-1-13.md`** (new): "A member can book several tools for the same days in one go".
  - **Fields:** fresh `uuidgen` id, `number: 13`, `serves` the first delivery plan, `estimate_minutes: 8`, no `taken_by` yet. It writes `src/bookings/form.ts`, and its inputs are that file, `src/bookings/overlap.ts` and `src/bookings/store.ts`.
  - **Criterion and first failing test:** one submission for three free tools makes three bookings. If one tool is taken, none is booked and the form names it.
  - **Edge:** `interface` to job 10, which shows the same form at the desk. Neither waits for the other.
- **`work-plans/no-waiting-1-08.md`** (goes away): renamed to `work-plans/no-waiting-2-01.md`. It keeps its `id` and text; only `serves` (the new plan) and `number` (1) change.
- **`work-plans/no-waiting-1-12.md`** (goes away): renamed to `work-plans/no-waiting-2-02.md`. It keeps its `id` and text; only `serves` (the new plan) and `number` (2) change.

## 2. Where each job stands

- **07:** in progress with implementer-7, untouched, in `no-waiting-1`.
- **08:** open, now job 01 of `no-waiting-2`; waits until that plan goes live.
- **09:** open and ready, in `no-waiting-1`.
- **10:** open and ready, in `no-waiting-1`.
- **11:** open and ready, in `no-waiting-1`.
- **12:** open, now job 02 of `no-waiting-2`; waits until that plan goes live.
- **13 (new):** open and ready in `no-waiting-1`; it is the next job given to an Implementer once the commit is in.

## 3. Reasons

1. `no-waiting-1` already has twelve jobs. Ended ones count and the limit is strict, so a thirteenth means a split.
2. No job is a duplicate or without a purpose, so none can simply be dropped.
3. The split follows meaning: 08 and 12 are the reminders, and they carry the two criteria about tools moving on time. The rest is about booking.
4. The first plan then has eleven jobs, and the new one sits in the live plan, so it can start now.
5. 07 is running and is not disturbed. Three of the four places are free, so 13, 09 and 10 can go next, then 11.
6. Only one delivery plan per strategic plan may be live, so the reminders come later. That is the price of this split.
7. The strategic plan allows three delivery plans and this makes two, so its file does not change.
8. Numbers are names: 08 and 12 are not used again in the first plan, and the unchanged `id`s keep links whole.
9. "All or none" when one tool is taken is my decision, as the meeting did not say. Correct it before 13 is given out if members want otherwise.
10. The eight minutes are the Implementer's estimate. I could not see the source, so they confirm it and the `writes` list before starting; over ten minutes, 13 is split.
