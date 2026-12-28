**First, today (19 November) is a Thursday.** If the helpers haven't been told, tell them before this evening not to come tonight and to come tomorrow, Friday, instead. The plan won't reach them in time.

## The change

One file changes: `.agent/plans/tiers/delivery-plans/machines-at-home-1.md`

Line 54 becomes:

```markdown
Every machine that has come back will be run once before it goes out again. Some now go out broken, and nobody knows until a member is at home with one. A helper tries them all on Friday evening, and the program holds back each one that has not been tried.
```

Line 62 becomes:

```markdown
Takes on the trial of each machine, on Friday evenings at the bench. Leaves the mending to the workshop.
```

Line 5, `version`, must change too, but don't edit it by hand. After saving the two lines, run these from the checkout:

```sh
pnpm agent-tools:build
pnpm agent-tools:plans --stamp
git add .agent/plans/tiers
pnpm agent-tools:plans
```

The stamp writes the new version, and the last command checks the plans. Commit once it finds no errors.

## What else I checked

- **Other plans and docs:** none of them names the day, including the work plan and `docs/desk/trial.md`, so they stay as they are.
- **Agreement:** this delivery plan has no `agreed` entry, and the strategic plan above it doesn't mention the day. Neither needs a new yes from you.
- **The plan's aim:** its criterion, stopping rule and work plan are unchanged. The program frees a machine when a helper presses the button, whatever the day.
- **The reason for the move:** I left the choir and the rain out, so the plan states only the current arrangement.

I haven't run the stamp or the check.
