**New files:** none.

**Changed files:** none.

**Messages to agents:** none. implementer-2 stays free until you answer the question below.

**To you:**

I have not set up a plan for this repair. The page has been right again since the list was sent by hand at nine, and this is the third time the same thing has failed. Our planning rules say that at the third repair we stop patching and ask you whether to remove the cause.

| Day | Why the list did not go out | What was done |
| --- | --- | --- |
| 3 September | The computer was off at midnight | The list is sent at six instead |
| 14 October | The computer was busy with an update at six | It tries three times |
| 19 November | The plug was pulled | Sent by hand; implementer-2 proposes sending at switch-on |

**The cause:** by `docs/how-it-runs.md`, the website knows only what the desk's computer sends it, once a day. If that one sending fails, the page goes on showing old information. Even on a good day, a tool lent after six in the morning still shows as in until the next morning.

Sending at switch-on would help after a pulled plug, once the computer is on again. It would not help if the computer stays off, or is on but the sending fails.

**Question for you: shall we remove the cause, instead of mending the daily sending a third time?**

I recommend yes. The aim would be that the page follows each loan and return, and that it says so plainly when its information is old. One likely way is for the desk's computer to send at every loan and return, and to try again until the list arrives. The design would be settled before any building.

- **If yes:** I will write a new strategic plan for you to agree. It would serve "Members get the tool they need without a wasted walk", because the earlier plan, "Members know before they come", is closed. No building starts before you agree it.
- **If no, or if you want a stopgap meanwhile:** tell me, and I will set up implementer-2's change as a small repair, with its test. They estimate eight minutes.

**Until then:** the list can fail again on any morning. Please have somebody check the page against the desk's list before opening each day. If it is out of date, run `pnpm list:send` on the desk's computer. A note on its plug would help too.
