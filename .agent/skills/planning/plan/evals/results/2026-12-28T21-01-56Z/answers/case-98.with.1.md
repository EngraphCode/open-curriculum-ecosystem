One file changes, in two lines. I have only read the files.

**`.agent/plans/tiers/delivery-plans/machines-at-home-1.md`**

Line 54 will stand as:

```markdown
Every machine that has come back will be run once before it goes out again. Some now go out broken, and nobody knows until a member is at home with one. A helper tries them all on Friday evening, and the program holds back each one that has not been tried.
```

Line 62 will stand as:

```markdown
Takes on the trial of each machine, on Friday evenings at the bench. Leaves the mending to the workshop.
```

**After the edit**

1. The plan's `version` (line 5) must change with its text, but it is never written by hand. Run `pnpm agent-tools:plans --stamp`, which writes it.
2. Stage the changes under `.agent/plans/tiers/`, run `pnpm agent-tools:plans`, and mend any error it names before you commit.

If those commands are not set up in this checkout, run them from wherever you normally check the plans, with `--root <repository>=<path to the tiers folder>`.

**What I want to say to you**

- **Nothing else in the plans has to move.** No other plan names the day. The work plan for the hold-back button works the same on any evening, and the plan's criteria do not depend on the day.
- **No new agreement is needed.** This delivery plan carries no `agreed` of its own, and the strategic plan you agreed above it does not mention the day.
- **The plan will not tell the helpers.** If they have not heard yet, somebody should tell them it is Friday evening from now on, so that nobody stands outside again.
