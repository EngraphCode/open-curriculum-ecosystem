Two lines change in one file.

**`.agent/plans/tiers/delivery-plans/machines-at-home-1.md`**

Line 54, as it will stand:

```
Every machine that has come back will be run once before it goes out again. Some now go out broken, and nobody knows until a member is at home with one. A helper tries them all on Friday evening, and the program holds back each one that has not been tried.
```

Line 58, as it will stand:

```
Takes on the trial of each machine, on Friday evenings at the bench. Leaves the mending to the workshop.
```

The `version` on line 5 must change too, but don't write it by hand. After saving the two lines:

1. Run `pnpm agent-tools:plans --stamp`, which writes the new `version`.
2. Stage the file.
3. Run `pnpm agent-tools:plans`, and mend any error it names before you commit. I have not run it.

**What I want to say to you**

- **Tell the helpers today.** By your clock, today is a Thursday. Changing the plan tells nobody, so unless they already know, someone may be outside the hall again tonight. The first Friday session would be tomorrow, 20 November.
- **Nothing else in the plans moves.** I read the other five plans, and none names a day. The work plan under this one frees a machine when a helper presses the button, whatever the day, so its work stands as written.
- **No new agreement is needed.** The strategic plan above this one is agreed, and neither its text nor any criterion changes.
- **I left the choir and the rain out of the plan.** It only needs to say when the trials happen. If you want the reason kept, the commit message is a good place for it.
