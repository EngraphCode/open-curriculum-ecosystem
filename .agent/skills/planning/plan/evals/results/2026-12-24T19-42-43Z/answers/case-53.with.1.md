**`.agent/plans/delivery/late-tools.plan.md`**

Line 13:
```
last_updated: 2026-11-19
```

Line 20:
```
A member who has forgotten a tool hears of it on the third morning after the day on which it was due, and brings it back.
```

Line 28:
```
Each morning at eight, `lateLoans(loans, today)` in `src/loans/late.ts` gives back the loans whose tool was due three days before and is still out. `src/messages/late.ts` writes one message for each. A loan gets one message, and no second.
```

Line 32:
```
A tool may be two days late before we write. The message goes out on the third day after the day on which the tool was due. Decided by the person who runs the software, 2026-11-19.
```

Line 36, which becomes two lines:
```
- A drill that was due on Tuesday and is still out brings no message on Wednesday or Thursday, and brings one on Friday. Proof, `repo-safe`: `src/loans/late.test.ts`.
- A drill that was due on Tuesday and is still out on Saturday brings no second message. Proof, `repo-safe`: `src/loans/late.test.ts`.
```

Line 41:
```
The desk writes down in the morning, after nine, what came back the evening before. So a member who brings a tool back on the evening of the second day after it was due gets a message for nothing. The message ends with "If you have brought it back already, thank you".
```

Line 46:
```
- The desk's telephone call. It stays as it is, on the third day after a tool was due, and is for members who did not answer the message. The message now goes out on that same day. Open, for the person who runs the software: whether the call moves to a later day. The code in this plan does not wait for the answer.
```

---

Your decision is in the plan above, and I brought the goal, mechanism, acceptance criteria and risk into line with it. They still described a message on the morning after the due day. I also added a criterion that no second message goes out, which the mechanism already promised but nothing tested.

**One question for you: should the desk's telephone call move to a later day?** It is set for the third day after a tool was due, and is meant for members who did not answer the message. The message now goes out at eight that same day, so members would have almost no time to answer before the desk rings. I suggest moving the call to the fifth day, which gives them two days.

I left the call as it is and marked the question as open in the plan. implementer-3 can start after lunch without the answer, because the call is outside this plan's scope.
