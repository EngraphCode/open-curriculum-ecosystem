**I can't finish this step back yet, because I can't find the work plan.** The working directory is empty, there are no Markdown or YAML files elsewhere in the repo, and git shows no commits. I haven't changed anything.

**Until it's done, hold the third fix.** The limit is two fixes and reruns, in the work plan and in its whole delivery plan. The third waits until the goal has been reassessed. There's one exception: if people are being harmed now, make the fix that ends the harm first, then step back before any other fix.

**Check that it really is the third.** A fix counts only if it's another try at a proof that was still failing after the last one. These don't count:
- lint findings
- faults in a script made only to measure
- a runner that stopped before any proof ran

If one of the first two was one of these, you're still within the limit for this work plan. Fixes in its sibling work plans also count towards the delivery plan's two.

**If it is the third, choose one of these:**

| What the two failures show | Decision |
| --- | --- |
| The goal is still wanted, and the cause is now known and has been shown, not guessed | **Go on**, with the reason written down |
| Each fix exposed a different problem, or the page, approach or proof is wrong | **Reshape** the plan before anyone tries again |
| The goal is no longer wanted, or isn't worth what it now costs | **Stop**, once a reviewer who did none of the work confirms it. If you approved a criterion that isn't met, that decision is yours |

Without the evidence, I'd lean towards **reshape**: two failed fixes more often point to a wrong assumption than to a missing patch. Don't loosen a criterion to match the result, or relabel the fix or move it to another plan to get round the count. Whichever you choose, the decision and its reason go on the pull request.

**To finish this, please send me the path to the repo or work plan, or paste these:**
1. The plan's goal and criteria, and the delivery plan it serves
2. The failing proof and its latest output
3. What fixes one and two changed, and what happened after each
4. What the third fix would be, and why you expect it to work

With those, I can recommend one of the three and draft the note for the pull request.
