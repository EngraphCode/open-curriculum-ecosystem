**No third fix starts yet. I can't finish the step back because the plan isn't here:** this repository has no commits and no plan files, and this session has no record of the first two fixes. I changed nothing.

**The rule:** a work plan gets two fixes and reruns together, and so does its whole delivery plan. A third at either level means stopping to assess the goal first. That holds unless people are being harmed now, in which case the fix that ends the harm goes ahead and the step back follows.

**First, check that it is a third.** A fix only counts if it is another try at a proof that was still failing after the last one. These don't count:
- lint findings
- faults in a script made only to measure
- a runner that stopped before any proof ran
- a job card replaced before any proof failed

**If it is, the decision is one of three:**

| Decision | When it fits |
| --- | --- |
| **Go on** | The goal is still wanted, and the two failures led to a cause you can now name and test. The third fix addresses that cause. |
| **Reshape** | The goal is still wanted, but the fixes failed for different or unknown reasons, or the plan rests on something untrue or left a design choice to the builder. Correct the plan before any more building. |
| **Stop** | The goal is no longer wanted, or there is a better way to it. A reviewer who did none of the work confirms this first. If the owner approved a criterion that isn't met, the owner decides. |

**My provisional advice is to reshape**, unless you can name one cause that explains both failures. Two misses more often point to a wrong premise than to a third patch being the right one. Loosening the criterion so it passes, or moving the fix to another plan to reset the count, isn't a way out.

**To finish this, please send me** the path to the right checkout, or paste:
1. The work plan and the delivery plan above it, including any fixes already counted there.
2. What each of the two fixes tried, and what the proof showed afterwards.
3. What the third fix would change, and why you expect it to work.

Is anyone being harmed by the fault right now? If so, tell me that first.
