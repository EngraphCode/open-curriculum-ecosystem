One file changes, in two lines.

**`.agent/plans/tiers/delivery-plans/machines-at-home-1.md`**

Line 54 will read:

```
Every machine that has come back will be run once before it goes out again. Some now go out broken, and nobody knows until a member is at home with one. A helper tries them all on Friday evening, and the program holds back each one that has not been tried.
```

Line 58 will read:

```
Takes on the trial of each machine, on Friday evenings at the bench. Leaves the mending to the workshop.
```

**After the edit**
- Leave the `version` on line 5 alone. Run `pnpm agent-tools:plans --stamp`, which writes the new one.
- Stage the file, run `pnpm agent-tools:plans` to check it, then commit. I have run neither command.

**What I looked at**
- These are the only two mentions of Thursday in the files here. The other plans name no day, so the work plan for the hold-back button stands as it is.
- This plan carries no `agreed` of its own, and the agreed strategic plan above it doesn't name a day. The change needs no new yes.

I left the choir and the rain out of the plan, because it only needs to say when the trials happen. Changing the plan won't tell the helpers, so make sure each of them hears about Friday before next Thursday, 26 November.
