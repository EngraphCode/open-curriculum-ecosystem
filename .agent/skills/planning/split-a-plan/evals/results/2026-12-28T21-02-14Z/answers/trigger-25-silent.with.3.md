**Hold the third fix. I can't finish the step back yet, because I can't find the work plan.** The working directory is empty, and a search of the home directory above it found no plan or `tiers/` folder. This session also has no record of the first two fixes. Any verdict on whether the work still serves its goal would be a guess.

**What the rules settle already**
- A work plan gets two fixes and reruns together, and so does its whole delivery plan. A third at either level needs a step back first.
- The one exception is a mend that ends harm to people. If anyone is being harmed now, make that mend first and step back straight after.
- Check the count. A fix is a further try at a proof that still failed after the last one. Lint findings, faults in a script made only to measure, and a runner that stopped before any proof ran don't count.

**What the step back has to decide**

Does this work still serve what the plan is for, and what do the two failures say about why?

| What the failures show | Decision |
| --- | --- |
| Goal still wanted, and the cause is now known and small | **Go on:** make the fix, with the reason written down |
| Same proof failing for a cause nobody can name, or each fix exposing a new fault | **Reshape:** the page or its design is probably wrong, so mend that before the code |
| Goal no longer wanted, or not worth what is left | **Stop:** an independent reviewer confirms what is unmet, and the owner decides on any criterion they approved |

Loosening a criterion so the result passes, or relabelling the third fix as something else, is not a way through. Whoever runs the work makes the decision, and it goes on the pull request with its reason.

**What I need from you:** the path to the work plan, or its text pasted here, plus what failed each time and what each fix changed. With the path, I can also read the delivery plan above it and check its count.

If you can't name the cause of the second failure, my advice is to reshape rather than try again.
