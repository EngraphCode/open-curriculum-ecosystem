**Work plan 3 starts now, and otter-5d3 takes it.** It is `.agent/plans/tiers/work-plans/library-hours-1-03.md`, "A message about opening hours is answered by itself".

- **Agreed:** the strategic plan `library-hours` has `agreed`, and this delivery plan is `live`.
- **Nothing holds it back:** it is in stage 2 and has no `waits_for`. In stage 1, work plan 1 is `done` and work plan 2 is `stopped`, and a stopped job also lets the next stage start.
- **Checkpoint held:** wren-9c1 held the midpoint at 09:00 today, after the stop. The decision was that the answer to messages is still wanted and the plan goes on as it stands.
- **What it needs is there:** `hoursPage`, in `src/web/hours-page.ts`, gives one line for each day.

**No file changes.** The delivery plan stays `live`, work plan 2 stays `stopped`, and work plan 3 stays `open` until its result has been judged.

**Brief to otter-5d3:** "You are the Implementer of `.agent/plans/tiers/work-plans/library-hours-1-03.md`, in this checkout, on `main`. That page is your whole job. Put its test in place first."

**Who does what next**
1. **Coordinator:** sees that no open branch or pull request already has work plan 3, then sends otter-5d3 the brief.
2. **otter-5d3:** writes the test, then the answer, updates `docs/desk/messages.md`, and opens the draft pull request.
3. **A Reviewer who did none of the work:** runs the proof as written and reads the result against the criterion.
4. **Coordinator:** if it is met, sets work plan 3 to `done` in that pull request; if not, sends it back with what was seen.
5. **Coordinator:** then steps back and holds the `before pull request` checkpoint, before marking the pull request ready.
