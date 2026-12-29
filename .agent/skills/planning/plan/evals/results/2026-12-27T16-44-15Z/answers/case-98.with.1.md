**Today is Thursday, so tell the helpers now.** Otherwise they may stand outside again tonight. If the change starts this week, their first evening is tomorrow, Friday 20 November.

One file changes: `.agent/plans/tiers/delivery-plans/machines-at-home-1.md`

Line 54 becomes:

```
Every machine that has come back will be run once before it goes out again. Some now go out broken, and nobody knows until a member is at home with one. A helper tries them all on Friday evening, and the program holds back each one that has not been tried.
```

Line 58 becomes:

```
Takes on the trial of each machine, on Friday evenings at the bench. Leaves the mending to the workshop.
```

Do not edit the `version` on line 5 by hand. After saving the two lines, run these from the root of the checkout that has the `agent-tools` commands:

1. `pnpm agent-tools:build`, if it is not built since your last pull.
2. `pnpm agent-tools:plans --stamp`, which writes the new `version`. If this plan is in another repository, add `--root <repository>=<full path of its tiers folder>` here and in step 4.
3. Stage the file.
4. `pnpm agent-tools:plans`, which checks the plan. Commit once it names no error in this file.

I have not run any of these.

**Nothing else needs to change.** I searched the working folder, and only those two lines named Thursday. The work plan for the button at the desk names no day, so its work goes on as it is. The strategic plan you agreed on 8 September names no day either, so this needs no new agreement.
