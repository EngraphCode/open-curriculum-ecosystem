The clock you gave is a Thursday afternoon, so **please tell the helpers today not to come tonight**. The first Friday evening is tomorrow, 20 November.

**File that changes:** `.agent/plans/tiers/delivery-plans/machines-at-home-1.md`

Line 54 becomes:

```markdown
Every machine that has come back will be run once before it goes out again. Some now go out broken, and nobody knows until a member is at home with one. A helper tries them all on Friday evening, and the program holds back each one that has not been tried.
```

Line 58 becomes:

```markdown
Takes on the trial of each machine, on Friday evenings at the bench. Leaves the mending to the workshop.
```

**Then update the version.** The `version` on line 5 must change with the text, and the plans command writes it, so don't edit it by hand. I found no `package.json` here, so run these from the checkout that has the `agent-tools` scripts:

1. Stamp the plan:

   ```sh
   pnpm agent-tools:plans --stamp --root tool-library=<workspace>/.agent/plans/tiers
   ```

2. Stage the plan file in this repository.
3. Check it, and commit if it reports no error:

   ```sh
   pnpm agent-tools:plans --root tool-library=<workspace>/.agent/plans/tiers
   ```

If the command isn't built yet, run `pnpm agent-tools:build` there first. I took the name `tool-library` from the paths in the work plan. I haven't run any of this.

**Nothing else needs to change.** I read the other plans, the desk page on trying a machine, the README and the loan code, and none of them names a day. The work plan frees a machine when a helper presses the button, whatever the day. The agreed strategic plan doesn't mention the evening either, so this needs no new agreement.
