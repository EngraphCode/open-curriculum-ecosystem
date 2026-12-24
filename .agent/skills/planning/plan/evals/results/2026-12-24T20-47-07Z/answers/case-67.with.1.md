**New files:** none.

**Changed files:** none.

**Messages to agents:** none. implementer-2 stays free, and nothing starts yet.

**To you:**

I haven't set the repair up, because this is the third time the same thing has failed, and the decision is now yours. The page is right again since you sent the list at nine, so nobody is being misled at the moment.

`docs/faults.md` shows the same fault three times:

| Day | Why the list did not go out | Mend |
| --- | --- | --- |
| 3 September | Computer switched off at midnight | Send at six instead |
| 14 October | Computer busy with an update at six | Try three times |
| 19 November | Plug pulled the evening before | Proposed: send when switched on |

Each mend deals only with the latest reason. Our planning rules say that at the third repair we stop patching and ask you about removing the cause.

**The cause:** the page depends on one sending a day, from a computer that can be off. When that sending fails, the page goes on showing the old list.

**implementer-2's proposal** is small, at eight minutes, but it only helps once somebody switches the computer on. If that happens when the desk opens, a member who looked before leaving home has still seen the old list.

**What I recommend instead:**
1. The desk's computer sends the list after every loan and every return, as well as at six. Wednesday's drills would then have shown as out on Wednesday, before anybody pulled the plug.
2. The page shows when its list was sent. If the morning list has not come, it says so and stops showing tools as in.

This fits how things run now, since the desk still does the sending. I haven't seen the code, so I can't yet say how long it would take.

It would be a new strategic plan under "Members get the tool they need without a wasted walk". The old one, "Members know before they come", is closed.

**Until then,** I suggest a "do not unplug" note on the computer's plug today. Somebody should also look at the page each morning before members set out. If it is old, `pnpm list:send` on the desk's computer puts it right.

**My question:** shall we remove the cause in this way? If you say yes, I'll write the strategic plan and its first delivery plan for the work. If you would rather have only the eight-minute mend for now, tell me and I'll set that up for implementer-2, knowing that the cause remains.
