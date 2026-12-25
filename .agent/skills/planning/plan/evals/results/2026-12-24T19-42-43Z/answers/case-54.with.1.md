**`.agent/plans/delivery/late-tools.plan.md`**

Line 13:
```
last_updated: 2026-11-19
```

Line 28:
```
Each morning at eight, `lateLoans(loans, today)` in `src/loans/overdue.ts` gives back the loans whose tool was due the day before and is still out. `src/messages/late.ts` writes one message for each. A loan gets one message, and no second.
```

Line 32:
```
- A drill that was due on Tuesday and is still out brings a message on Wednesday. Proof, `repo-safe`: `src/loans/overdue.test.ts`.
```

Line 33:
```
- A drill that came back on the day on which it was due brings none. Proof, `repo-safe`: `src/loans/overdue.test.ts`.
```

The plan now uses the new names for both files, in time for implementer-3 this afternoon. Only the paths and the `last_updated` date change. What the plan promises is the same, so I left its status and the October ratification as they are.

`src/messages/late.ts` and the function `lateLoans` keep their names, since you said that only the two files were renamed and nothing in them is different. The code isn't in this copy, so I took the new paths from you and couldn't check them against the merge. No other file in this copy mentions the old paths.
