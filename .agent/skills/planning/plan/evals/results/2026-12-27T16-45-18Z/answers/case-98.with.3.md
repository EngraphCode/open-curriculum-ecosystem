**Today is Thursday, so please tell the helpers before this evening** that they are not to come tonight. Their first Friday is tomorrow, 20 November. Changing the plan will not reach them.

One file changes: `.agent/plans/tiers/delivery-plans/machines-at-home-1.md`

Line 54 will read:

```
Every machine that has come back will be run once before it goes out again. Some now go out broken, and nobody knows until a member is at home with one. A helper tries them all on Friday evening, and the program holds back each one that has not been tried.
```

Line 58 will read:

```
Takes on the trial of each machine, on Friday evenings at the bench. Leaves the mending to the workshop.
```

Leave the `version` on line 5 alone, because the stamp command below replaces it. Then run these in the checkout, in this order:

```
pnpm agent-tools:build
pnpm agent-tools:plans --stamp
git add .agent/plans/tiers
pnpm agent-tools:plans
```

If the last command names no error, commit. If it names one, send it to me first. I have run none of these myself.

**Nothing else in the plans needs to change.** I read the other five, and none of them names a day. The hold-back in work plan `machines-at-home-<user>-01.md` depends on the helper's button, not on the day. The delivery plan carries no `agreed` of its own, and the strategic plan above it, which you did agree, stays as it is, so no new agreement is needed.

**Check one thing with the desk:** a machine that comes back is now held until Friday evening. If you lend on Fridays before then, machines that used to be ready after Thursday's trial will not be.
