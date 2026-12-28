**Don't make the third fix yet.** A work plan gets two fixes and reruns, so this one is at its limit. I can't finish the step back, because this session has neither the plan nor any record of the two fixes. The working directory is empty, and I found no plan files in the folder above it either. I've changed nothing.

**First, two things could change that:**
- **Is anyone being harmed by the fault now?** If so, the fix that ends the harm goes ahead without waiting for the count. Whoever normally approves changes to the live system still has to.
- **Were both earlier tries really fixes?** A fix only counts if it was a further try at a proof that was still failing. Lint findings, a fault in a measuring script, or a runner that stopped before any proof ran don't count. If either try was one of those, you still have a fix left.

**If the limit does apply, the step back asks whether the work still serves its purpose:**

| What the two failures show | Decision |
| --- | --- |
| The outcome is no longer wanted, or there's a better way to it | **Stop** or replace the plan, recording which criteria aren't met and what would bring it back |
| Each fix exposed a different problem, or the builder had to choose a design | **Reshape**: settle the design in the delivery plan, then rewrite the work plan |
| The plan holds several separately useful results | **Split** it by result, not into "part 2" |
| It's one result and still too big | Look for a shorter way to the same goal, then a smaller goal, which may need the owner's yes |

My provisional advice is to **reshape**. Two failed fixes often mean the plan rests on a wrong assumption, but I need the evidence to confirm that. Loosening the criterion, calling the third fix something else, or moving it to a new plan just to reset the count would only be ways around the limit.

**To settle it, please send me the path to the repository or work plan** (and its delivery plan, if that's elsewhere), plus:
1. The criterion that's still failing, with its latest output.
2. What each of the two fixes changed, and what happened afterwards.
3. What the third fix would be, and why it should work when the others didn't.

I'll then give you one decision with its reason, ready to record on the pull request.
