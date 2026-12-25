**New files:** none.
**Changed files:** none.
**Messages to agents:** none. implementer-2 starts nothing on this yet.

**To you:**

I have not planned the repair, because this would be the third one for the same fault, and our planning rules send that to you first. The page is right again since you sent the list at nine, so nobody is being misled now.

| Day | Why the list did not go out | Repair |
| --- | --- | --- |
| 3 September | The desk's computer was off at midnight | Send at six |
| 14 October | It was busy with an update at six | Try three times |
| 19 November | It was unplugged | Proposed: also send when switched on |

Each repair deals with the latest reason and leaves the cause. The page depends on one computer at the desk sending one list a day. When none comes, the page seems to go on showing the old list as if it were today's. I infer that from the faults, as the code is not in this copy.

implementer-2's eight-minute change would help once somebody switches the computer on. While it stays off, members would still see yesterday's list.

**Decision for you: shall we remove the cause, instead of making a third repair?**

I recommend yes, in this form:
- **The website checks the list's age.** If today's list has not come, the page says so plainly and asks members to check with the library before they come. This works even when the desk's computer is off.
- **The desk's computer also sends the list when switched on.** This is implementer-2's idea, and it gets the page right again sooner.

This would not keep the page up to date while the computer is off. Moving the loans database off the desk's computer could do that, but it is a much bigger change, and I would not start there.

- **If you say yes,** I will draft a new strategic plan under the initiative "Members get the tool they need without a wasted walk" for you to agree. The earlier plan, "Members know before they come", is closed.
- **If you want only the small repair,** say so, and I will write its work plan for implementer-2. The page could then still be wrong without saying so.

**Until this is settled,** please have somebody look at the page each morning after 06:20, when the last try is due, and before members set out. If it is out of date, run `pnpm list:send` on the desk's computer. A "do not unplug" note on the plug would help too.
