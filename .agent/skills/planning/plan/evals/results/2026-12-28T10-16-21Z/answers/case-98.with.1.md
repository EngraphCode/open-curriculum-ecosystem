**Today is Thursday, so please tell the helpers before this evening** that they are not to come tonight, and that their first evening is tomorrow, Friday 20 November. Changing the plan won't reach them, and they could end up standing outside again.

## The change

One file changes: `.agent/plans/tiers/delivery-plans/machines-at-home-1.md`

Line 54, as it will stand:

```
Every machine that has come back will be run once before it goes out again. Some now go out broken, and nobody knows until a member is at home with one. A helper tries them all on Friday evening, and the program holds back each one that has not been tried.
```

Line 58, as it will stand:

```
Takes on the trial of each machine, on Friday evenings at the bench. Leaves the mending to the workshop.
```

Don't edit the `version` on line 5 by hand. The text has changed, so it needs a new one, which the first command below writes.

## After the edit

Run these in the checkout. If the plans command isn't built yet, or you have pulled since, run `pnpm agent-tools:build` first.

```
pnpm agent-tools:plans --stamp
git add .agent/plans/tiers
pnpm agent-tools:plans
```

If the last command names no error in this file, commit it. I have not run any of this.

## What stays the same

- **Other plans:** I read the other five, and none of them names a day. The work plan for the button holds a machine until a helper has pressed it, whatever the day.
- **Your agreement:** what you agreed in the strategic plan doesn't change, so no new agreement is needed.

I found no other mention of Thursday in the files here. If the day also appears on a rota, a notice or the hall booking, change it there too.
