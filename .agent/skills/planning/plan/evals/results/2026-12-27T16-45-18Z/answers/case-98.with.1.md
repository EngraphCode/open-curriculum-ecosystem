**File that changes:** `.agent/plans/tiers/delivery-plans/machines-at-home-1.md`

Line 54, as it will stand:

```markdown
Every machine that has come back will be run once before it goes out again. Some now go out broken, and nobody knows until a member is at home with one. A helper tries them all on Friday evening, and the program holds back each one that has not been tried.
```

Line 58, as it will stand:

```markdown
Takes on the trial of each machine, on Friday evenings at the bench. Leaves the mending to the workshop.
```

Don't edit the `version` on line 5 by hand. After you save, run these from the checkout:

1. `pnpm agent-tools:build`
2. `pnpm agent-tools:plans --stamp`, which writes the new `version`.
3. `git add .agent/plans/tiers`
4. `pnpm agent-tools:plans`, which checks the plans. Mend any error it names, then commit.

**What I want to say to you**

- **Today is Thursday, by your clock.** If the helpers have not heard yet, tell them now, so that nobody comes to a closed hall tonight. The first Friday is tomorrow, 20 November. The plan does not reach them by itself.
- **Nothing else has to move.** No other file here names the day. The work plan, `machines-at-home-<user>-01.md`, only holds a machine back until a helper presses the button, whatever the day.
- **No new agreement is needed.** The change leaves the criteria and the agreed strategic plan above it as they are.

I have only read the files. Nothing has been changed, stamped or checked yet.
