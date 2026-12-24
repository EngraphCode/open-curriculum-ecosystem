**Condition:** nothing below is committed until a Reviewer who wrote none of this plan agrees that 08 and 12 are the same job. All the changes then go in as one commit. If the Reviewer disagrees, change nothing, and I step back and split the plan.

## 1. Files

All paths are under `.agent/plans/tiers/`.

- **`work-plans/no-waiting-1-12.md`: goes away.** It is deleted, not closed as stopped, because closed jobs still count towards the twelve. The commit message says that it repeated 08 and names the Reviewer who agreed.
- **`work-plans/no-waiting-1-08.md`: changes.** "When it stops" also takes over 12's one extra point: it stops if a member has given no address to write to. Its criterion, proof and job stay as they are.
- **`work-plans/no-waiting-1-13.md`: new, titled "A member can book several tools in one go".**
  - **Fields:** it has a fresh `id`, `number: 13`, `serves: 214fa82d-a8c7-49d5-a026-52095248d139` and `estimate_minutes: 8`. It has no `taken_by`.
  - **Criterion and test:** a member picks several tools for the same days and sends the form once, and each tool then stands in their list. If one tool is not free, none is booked and the form names that tool.
  - **Files:** it writes `src/bookings/form.ts`, and its inputs are that file, `src/bookings/overlap.ts` and `src/bookings/store.ts`.
  - **Edge:** one of kind `interface` to 10, which uses the same form. Neither job waits for the other.
- **`delivery-plans/no-waiting-1.md`: changes.** In the second stage and in pull request `#B`, 12's id (`6b8de320-374f-4010-aca5-9b56be899294`) comes out and 13's new id goes in. Nothing else on the page changes.

## 2. Where each job stands

- **07:** in progress with implementer-7, and its file is untouched. It was taken at 08:50, so it is 15 minutes in, past the ten-minute limit. It finishes what is in hand, then I take a step back.
- **08:** open and ready. It is now the only job for the evening message.
- **09:** open and ready, unchanged.
- **10:** open and ready, unchanged. It shares the form with 13.
- **11:** open and ready, unchanged.
- **12:** taken out as a repeat of 08. It never started, and its number is not used again.
- **13 (new):** open and ready for an Implementer once the commit is in, in stage two and pull request `#B`.

## 3. Reasons

1. The plan already has twelve jobs, which is its ceiling. Ended jobs count, so a thirteenth cannot simply be added, however small.
2. 08 and 12 are one job in different words: same evening, members, message, bookings and sender. Building both would write to members twice.
3. I keep 08 because it fixes the hour and a single message. No other job names 12 in an edge, and no criterion is lost.
4. Taking out the repeat brings the plan to eleven, and the new job makes twelve. No split or second delivery plan is needed.
5. The new job belongs here because the plan's Intent takes on bookings.
6. "All or none" is my decision, so that the Implementer has no choice left to make. Tell the members' meeting, which may prefer otherwise.
7. Eight minutes is the Implementer's own figure, and I have not checked it against the code, which is not here. If the job needs files beyond the form, `writes` and the estimate are corrected before it starts.
8. The plan is now full again: the next request means another repeat found, or a split.
