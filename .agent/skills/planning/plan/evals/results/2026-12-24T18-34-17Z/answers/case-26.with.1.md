## 1. Files

All paths are under `.agent/plans/tiers/`. Each new `id` is made once with `uuidgen` and used wherever that plan is named. The changes go in one commit, after a Reviewer who wrote none of this has read the split and `pnpm agent-tools:plans` passes.

- **`delivery-plans/no-waiting-1.md`** changes and stays `live`.
  - The ids of 08 and 12 leave stage 2 and pull request `#B`, and the new job's id joins both.
  - Criteria `#c2` (fetched on the day) and `#c3` (back on the day due) move out. Intent now ends at the desk handing over the tool, and leaves reminders and returns to the next delivery plan.
- **`delivery-plans/no-waiting-2.md`** is new: "Members are reminded to fetch a tool and to bring it back".
  - It is written in full with `state: written`, `place: 2` and `kind: new work`. It serves the same strategic plan and advances its `#c1`.
  - It takes over the two moved criteria word for word, with their proofs, as its `#c1` and `#c2`. It has one stage and one pull request `#A` (`tool-library`, ordinary risk), both listing the two message jobs, with the first as `midpoint`.
- **`work-plans/no-waiting-1-08.md`** goes away by being renamed to the next file.
- **`work-plans/no-waiting-2-01.md`** is the old 08 with the same `id` and text. Only `number: 1` and `serves` (now the new delivery plan) change.
- **`work-plans/no-waiting-1-12.md`** goes away by being renamed to the next file.
- **`work-plans/no-waiting-2-02.md`** is the old 12 with the same `id` and text. Only `number: 2` and `serves` (now the new delivery plan) change.
- **`work-plans/no-waiting-1-13.md`** is new: "A member can book several tools for the same days in one go". It has `number: 13`, serves `no-waiting-1`, `estimate_minutes: 8` and no `taken_by`.
  - **Criterion and first proof:** one booking of three tools for the same days puts all three in the member's list. If one is not free, nothing is booked and the member is told which. Failing tests for both cases come first.
  - **Inputs and writes:** its inputs are `src/bookings/form.ts`, `overlap.ts` and `store.ts`. It writes `src/bookings/form.ts` and a new `src/bookings/several.ts`.
  - **Edge:** one `interface` edge to job 10, whose result is the booking form that both use.

## 2. Where each job stands

- **07:** in `no-waiting-1`, in progress with implementer-7, untouched.
- **08:** now `no-waiting-2-01`, open. It is not given out until `no-waiting-1` has ended and `no-waiting-2` is live.
- **09:** in `no-waiting-1`, open, can be given out now.
- **10:** in `no-waiting-1`, open. It is given out when one of the four places falls free.
- **11:** in `no-waiting-1`, open, can be given out now.
- **12:** now `no-waiting-2-02`, open, waiting as 08 does.
- **New job:** `no-waiting-1-13`, open, can be given to an Implementer as soon as the commit is in.

## 3. Reasons

1. `no-waiting-1` already has twelve jobs. That is the strict ceiling, and ended jobs count, so a thirteenth means a split.
2. The split follows the subject: booking a tool stays, and reminding members moves. Jobs 08 and 12 are the only message jobs.
3. The two moved criteria are what those messages are for. They are neither dropped nor loosened, and the owner should be told of the move.
4. `no-waiting-1` then has eleven jobs and `no-waiting-2` has two. The strategic plan allows three delivery plans, and this is the second.
5. Only one delivery plan per strategic plan may be live, so the new job goes in the live one. The cost is that both messages wait.
6. Eight minutes is within the ten allowed, so the job stays whole. Its number is 13 because 08 and 12 are not used again.
7. At most four jobs run at once: 07, 13, 09 and 11 now. Job 10 comes later because it shares the form with 13.
8. "All or nothing" when a tool is taken is my choice, so that nobody gets half a booking. The meeting may overrule it.
9. The application's code is not here, so the Implementer confirms the paths in 13 before starting.
