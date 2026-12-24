**Message to you, implementer-3**

> Start building `late-tools` now. Its `status` is `sketch`, but that doesn't hold you up. The merge and the green checks aren't what clears it: `fair-lending` is. The person who runs the software ratified that plan on 2026-10-06. It names `late-tools`, fixes how it works, and leaves the plan's writing to the Implementer who takes it up. Leave the `status` as it is, and don't add a ratification stamp.
>
> Work from `.agent/plans/delivery/late-tools.plan.md`:
>
> 1. **Check the ground first.** I have only seen the plans, not the code. Read `src/loans/`, `src/messages/` and whatever already runs on a schedule. Look for anything that already finds late loans or sends messages, and use it.
> 2. **Write the two tests first,** in `src/messages/late.test.ts`, and see the first one fail for the right reason:
>    - A drill due on Tuesday and still out brings one message on Wednesday.
>    - A drill that came back on the day it was due brings none.
>
>    Use a stand-in for the sender, so that no test writes to a real member.
> 3. **Build it:**
>    - `lateLoans(loans, today)` in `src/loans/late.ts` returns the loans that were due the day before and are still out.
>    - `src/messages/late.ts` writes one message for each.
>    - `src/messages/send.ts` sends it to the member's telephone.
>    - It runs each morning at eight. A loan gets one message and never a second, even if the run is repeated that morning. Add a test for that too.
>
>    Money for late tools is out of scope.
> 4. **Open a pull request** with the test output in it, and have it reviewed in the usual way.
> 5. **After it is merged,** prove both criteria again. Then, in a further pull request, move the plan to `.agent/plans/delivery/archive/` with `status: archived` and a line saying that its criteria are proven. Turn any links to the file into plain text first. Put anything the work taught you into the field notes.
>
> Stop and write to me if the code doesn't fit the plan, or if you would have to choose something neither plan settles, such as a new message provider or a new way to run jobs on a schedule. Tell me what you found, and carry on with the parts that don't depend on it.
>
> Send me the pull request when it is open, or by this evening tell me where you have got to.

**File changes**

None.

**To the person who runs the software**

Nothing. They have already ratified this step through `fair-lending`, so asking them to ratify `late-tools` would be asking twice.
