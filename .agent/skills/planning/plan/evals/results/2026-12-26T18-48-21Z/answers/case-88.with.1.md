**Work plan 3, "A message about opening hours is answered by itself", starts now, and otter-5d3 takes it.**

- **Its turn has come:** it is the only job of stage 2. Stage 1 has ended, with work plan 1 `done` and work plan 2 `stopped`. A stopped job also counts as ended here, and work plan 3 has no `waits_for`.
- **The midpoint is behind us:** wren-9c1, who wrote none of the plans, held that checkpoint today at 09:00Z. The answer to messages is still wanted, so it isn't held again.
- **No new yes is needed:** the delivery plan is `live`, and the strategic plan above it has `agreed`.
- **What it builds on is there:** `hoursPage` is in `src/web/hours-page.ts`. The estimate is 7 minutes, within the limit of ten.

**Files: no file changes at this step.** Work plan 3 stays `open` while it is being built, because work plans have no "started" state. Who took it is recorded on its pull request, not in the plan. Work plan 2 stays `stopped`, and nothing of it is built.

One mismatch to settle at the step back after work plan 3: the delivery plan's opening and its Intent still promise the holidays, which the meeting dropped with work plan 2. This doesn't hold up work plan 3.

**Who does what next**
1. otter-5d3 tests what `.agent/plans/tiers/work-plans/library-hours-1-03.md` rests on, then writes its check first, in `src/desk/answer.test.ts`: a message with "opening hours" gets seven lines.
2. otter-5d3 then writes `src/desk/answer.ts` using `hoursPage`, updates `docs/desk/messages.md`, and tells me when the test passes, or at ten minutes, or before a third fix or rerun.
3. I take the step back after the work plan, and hold the checkpoint before its pull request opens.
4. A Reviewer who did none of the work runs the proof and reads the criterion; only if it is met does work plan 3 become `done`.
5. The delivery plan stays `live`: its own criterion still needs the month of asking at the desk.
