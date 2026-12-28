**Hold the third fix. I can't finish the step back yet, because the work plan isn't in this checkout.** The repository has no commits, plan files or code, and this conversation doesn't include the first two fixes. I've changed nothing.

A work plan gets two fixes and reruns. After that, whoever runs the work decides whether to go on, reshape it or stop. The one exception is a fix that ends harm to people: if that's the case here, it goes ahead now, with the usual approval for any live change.

**First, check the count.** A fix only counts if it was another try at a proof that was still failing. These don't count:
- a lint finding
- a fault in a script made only to measure
- a runner that stopped before any proof ran
- a job card replaced before any proof had failed

If one of the two was any of these, you're still within the limit and this fix can go ahead.

**If both count, what the failures show points to the decision:**

| What the failures show | Decision |
| --- | --- |
| The outcome is no longer wanted, or no longer serves the delivery plan | Stop, and record why, what is unmet and what would bring it back |
| The plan rests on something untrue, or left the builder a design choice | Reshape: settle the design in the plan above, then correct this one |
| The same proof fails for a different reason each time | Reshape: the job probably holds more than one concept, or its cause isn't understood |
| The proof doesn't test what the criterion means | Correct the proof, but don't bend the criterion to fit the result |
| The cause is now known and shown by evidence, and the plan is otherwise sound | Going on may be justified, with the reason written down first |

My default is to **reshape**. Two failed fixes suggest the plan or the diagnosis is wrong, so a third needs evidence that the first two lacked. Don't loosen the criterion, call the plan `done`, or move the fix into a new plan to reset the count.

**To make the actual decision, I need** the path to the checkout with the work plan and its delivery plan, or their text pasted here. Please include:
1. The proof that is failing, and its latest output.
2. What each of the first two fixes changed, and what happened afterwards.
3. What the third fix would change, and why you expect it to work.

With those I can recommend one of the three and draft the reason for the pull request.
