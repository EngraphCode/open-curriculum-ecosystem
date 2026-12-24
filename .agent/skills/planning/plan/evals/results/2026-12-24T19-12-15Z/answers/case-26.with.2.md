The plan already has twelve work plans, its ceiling, so I split it rather than add a thirteenth. The two message jobs move to a second delivery plan, and the new job takes a place in the live one.

**1. Files** (under `.agent/plans/tiers/`)

- **`delivery-plans/no-waiting-1.md`** changes and stays `live`.
  - The ids of 08 and 12 leave `stages` and pull request `#B`, and the new job's id joins the second stage and `#B`. It then has eleven work plans.
  - Criteria `#c2` (fetched on the day) and `#c3` (back on the day) move out, word for word with their proofs. Intent now says that reminders belong to the second plan.
- **`delivery-plans/no-waiting-2.md`** is new: "Booked tools are fetched and brought back on the day", written in full, with `state: written` and `place: 2`.
  - It serves the same strategic plan and advances its `#c1`. The two moved criteria become its `#c1` and `#c2`.
  - It has one stage and one pull request with both message jobs, `midpoint` on the first, and an `ordering` edge to `no-waiting-1`, whose end it waits for.
- **`work-plans/no-waiting-1-13.md`** is new: "A member can book several tools for the same days in one go".
  - It has `number: 13`, `estimate_minutes: 8`, and writes `src/bookings/form.ts`. An `interface` edge to job 10 covers the form they share.
  - Its criterion is that one sending of the form books every chosen tool, or none if one is taken, and names that tool. A test that fails comes first. Each tool keeps its own booking record, so cancelling and lists work as before.
- **`work-plans/no-waiting-1-08.md`** goes away, moved to **`work-plans/no-waiting-2-01.md`**. It keeps its `id` and text; only `number` (1) and `serves` change.
- **`work-plans/no-waiting-1-12.md`** goes away, moved to **`work-plans/no-waiting-2-02.md`** in the same way, with `number: 2`.

**2. Where each job stands**

- **07:** in progress with implementer-7 in `no-waiting-1`, untouched. It was taken 15 minutes ago, so if more than ten were implementation, it finishes and then gets a step back.
- **08:** open, now `no-waiting-2-01`; waits until `no-waiting-1` has ended.
- **09:** open in `no-waiting-1`, unchanged and ready.
- **10:** open in `no-waiting-1`, unchanged and ready.
- **11:** open in `no-waiting-1`, unchanged and ready.
- **12:** open, now `no-waiting-2-02`; waits until `no-waiting-1` has ended.
- **New job:** open as `no-waiting-1-13`. It can be given out once the split is reviewed and committed and the plans check passes.

**3. Reasons**

1. Twelve is a strict ceiling that counts ended jobs, so eight minutes of work does not excuse a thirteenth.
2. No job is there twice or without use, so none can be dropped; the plan has to be split.
3. The split follows the subject: making a booking stays, and reminding members of the day moves. The moved criteria are the ones the messages serve.
4. Only one delivery plan per strategic plan may be live. The new job is wanted this season, so it goes in the live one.
5. The cost is that both messages wait for the first plan to end, including its twenty timed visits. The members' meeting should be told.
6. The second plan is within the appetite of three, so the strategic plan's file does not change.
7. The new job is number 13 because numbers are names: 08 and 12 are not used again.
8. A Reviewer who wrote none of this checks the split before the commit, including that no criterion was loosened.
9. At most four agents run at once, so three of 09, 10, 11 and 13 can run beside 07. I would give out 13 first.
10. I found no source files here: the form's path comes from job 10, so the Implementer confirms it and the estimate before starting.
