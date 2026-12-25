**Message to implementer-3**

> Build `late-tools` today, from `.agent/plans/delivery/late-tools.plan.md`. You don't need to wait for this evening.
>
> The plan is still marked `sketch`, and this morning's green checks only looked at its form, so neither is your go-ahead. That comes from `.agent/plans/strategic/fair-lending.plan.md`, which the person who runs the software ratified on 2026-10-06. Its "Next" section names this step and says that the Implementer who takes it up writes its plan and builds from it. Your plan stays within that step. Leave its `status` as it is, and don't record a ratification that nobody gave.
>
> 1. Write the two tests in `src/messages/late.test.ts` first, and see them fail:
>    - A drill that was due on Tuesday and is still out brings a message on Wednesday.
>    - A drill that came back on the day it was due brings none.
> 2. Add a third test for the plan's "one message, and no second": the same drill, still out, brings nothing on Thursday, and nothing more if Wednesday's job runs twice.
> 3. Build `lateLoans(loans, today)` in `src/loans/late.ts`, the message in `src/messages/late.ts`, the sending through `src/messages/send.ts`, and the daily run at eight. I can't see the code from here, so check what already exists before you add to it.
> 4. Use a stand-in for the sender in the tests, so that no real member gets a message.
> 5. Open a pull request with the tests' output in it, and have it reviewed and merged in the usual way.
>
> Money for late tools is out of scope. If the work needs something beyond the ratified step, such as a second message, another channel or a new paid service, leave that part out, carry on with the rest, and tell me what you found.

**Files that change:** none.

**To the person who runs the software:** nothing. They have already ratified this step, and there is nothing for them to decide this evening.
