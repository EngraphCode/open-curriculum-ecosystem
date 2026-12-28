Change one file, `.agent/plans/tiers/delivery-plans/machines-at-home-1.md`, in two places.

**Line 54**, as it will stand:

```markdown
Every machine that has come back will be run once before it goes out again. Some now go out broken, and nobody knows until a member is at home with one. A helper tries them all on Friday evening, and the program holds back each one that has not been tried.
```

**Line 62**, as it will stand:

```markdown
Takes on the trial of each machine, on Friday evenings at the bench. Leaves the mending to the workshop.
```

Do not edit the `version` on line 5 by hand. After the two edits:

1. Run `pnpm agent-tools:plans --stamp`, which writes the new `version`.
2. Stage the file.
3. Run `pnpm agent-tools:plans`, and mend any error it names before you commit.

I have run none of these.

**What else I looked at:** no other plan names the day, so no other file changes. The work plan `machines-at-home-<user>-01.md` stands as it is: the program frees a machine when a helper presses the button, whatever the day. This plan has no `agreed` of its own, and nothing agreed above it mentions the day, so the change needs no new yes.

I left the choir and the rain out of the plan, because whoever works from it needs only the day.

**One thing to do outside the plan:** make sure every helper has heard that it is Friday now, so that nobody stands outside again. The plan will not tell them.
