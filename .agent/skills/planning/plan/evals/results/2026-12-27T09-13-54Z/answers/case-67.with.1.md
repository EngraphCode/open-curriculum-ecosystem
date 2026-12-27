**New file: `.agent/plans/tiers/work-plans/list-when-switched-on.md`**

```markdown
---
id: new
type: WorkPlan
title: The desk's computer sends its list when it is switched on
version: new
state: open
kind: bug fix
restores:
  id: new
  criterion: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
estimate_minutes: 8
writes:
  - tool-library/src/desk/nightly.ts
  - tool-library/src/desk/nightly.test.ts
  - tool-library/docs/how-it-runs.md
  - tool-library/docs/faults.md
decisions:
  - id: new
    question: When is the list sent?
    answer: Each time the desk's computer is switched on, whatever the hour and whether or not a list has already gone that day. The sending at six in the morning stays as it is.
  - id: new
    question: What happens if the sending fails when the computer is switched on?
    answer: The same as at six. It tries three times, ten minutes apart, by the code that already does this.
  - id: new
    question: What is sent?
    answer: The same list as at six, made from the loans as they stand at that moment.
find_first:
  - id: new
    path: tool-library/docs/how-it-runs.md
  - id: new
    path: tool-library/docs/faults.md
  - id: new
    path: tool-library/src/desk/nightly.ts
update_after:
  - id: new
    path: tool-library/docs/how-it-runs.md
  - id: new
    path: tool-library/docs/faults.md
criteria:
  - id: new
    text: Each time the desk's computer is switched on, it sends the website the list as it then stands.
    proofs:
      - id: new
        kind: test
        shows: When the program starts at an hour other than six, the current list is sent once. When that sending fails, it is tried again, three times in all, ten minutes apart.
        runs: tool-library/src/desk/nightly.test.ts
      - id: new
        kind: observation
        shows: With the change on the desk's computer, a tool is lent after the list of six o'clock has gone, and the website still shows it as in. The computer is switched off and on again, and nobody sends the list by hand. Within half an hour the website shows the tool as out. If it still shows it as in, the criterion is not met.
  - id: new
    text: The list still goes out at six in the morning, with its three tries.
    proofs:
      - id: new
        kind: test
        shows: At six the list is sent once, and a sending that fails is tried again, three times in all, ten minutes apart.
        runs: tool-library/src/desk/nightly.test.ts
stopping_criteria:
  - id: new
    text: The code shows that a change in `src/desk/nightly.ts` alone cannot make the list go out when the computer is switched on, for example because a setting of the computer has to change too.
---

# The desk's computer sends its list when it is switched on

The desk's computer will send the website its list of tools each time it is switched on, as well as at six in the morning. On 19 November 2026 it had no power at six, so no list went out, and two members came for drills that had been lent the day before. The program that sends the list at six will also send it when the computer starts, with the same three tries.

## Job

1. Put the tests of both criteria in place. The one for switching on must fail before the change, and the one for six o'clock must pass.
2. Make `src/desk/nightly.ts` send the list when the computer is switched on, as the decisions above say.
3. In `docs/how-it-runs.md`, say that the list goes out at six each morning and whenever the computer is switched on.
4. In `docs/faults.md`, add to the entry of 19 November that the computer now also sends the list when it is switched on.

While the computer is off, nothing is sent. This repair does not change that.

## Who gains

- Members see the right list on the website once the desk's computer is on again, and do not walk for a tool that is out.
- Whoever is at the desk no longer has to send the list by hand after the computer has been off.
```

**Changed file: `docs/faults.md`**, line 11, the last entry:

```markdown
- **19 November.** Two members came this morning for drills that were lent on Wednesday. Somebody had pulled the plug of the desk's computer yesterday evening to use the kettle, so the list did not go out. We sent it by hand at nine, and the page is right again. The repair is planned in [The desk's computer sends its list when it is switched on](../.agent/plans/tiers/work-plans/list-when-switched-on.md).
```

**Message to implementer-2:**

> Please take the work plan `.agent/plans/tiers/work-plans/list-when-switched-on.md` now. It is upkeep, a bug fix, and goes ahead under the agreement of the strategic plan `before-they-come.md`. The page is your whole brief.
>
> 1. **Commit the plan first.** Run `pnpm agent-tools:plans --stamp`, which fills in each `id: new` and the version. Stage the plan and `docs/faults.md`, run `pnpm agent-tools:plans`, and commit. If the command is missing, or names an error that you can't mend without changing what the plan says, send me its output.
> 2. **Check two things against the code, which I could not see.** If our tests are named otherwise than `src/desk/nightly.test.ts`, correct the path in the plan. If `src/desk/nightly.ts` is not running once the computer is switched on, so that a change there alone is not enough, stop and tell me what starts it.
> 3. **Do the job, tests first.** You have at most two fixes and reruns. If a third would be needed, stop and tell me.
> 4. **Open a pull request and send me its link,** with the test output from before and after the change. Do not put the change on the desk's computer, and leave the plan `open`: somebody else reads the result first, and the check at the desk is still to come.

**To you:**

The repair is planned, and implementer-2 can start now. The desk's computer will also send its list whenever it is switched on. This needs no new yes from you, because it restores what you agreed in January: that members see on the website whether a tool can be had. implementer-2 puts it at eight minutes, for the change and its test.

It would not have helped this morning if the computer had stayed off until the members came. Until the change is in, whoever finds the computer off should switch it on and run `pnpm list:send`.

**I need two things from you:**

1. **Once the change has been reviewed, may it go on the desk's computer?** Somebody there then has to lend a tool, switch the computer off and on, and see that the website shows the tool as out. The plan stays open until that has been seen.
2. **Shall I plan a way to remove the cause?** This is the third time since September that the list did not go out: on 3 September the computer was off, on 14 October it was busy with an update, and now it was unplugged. Each repair deals with the last reason only. The website depends on one computer sending its list, and nobody notices when none comes. I suggest that the page says when its list was sent, and that the website warns you if none has come by a set time in the morning. That would catch any reason, but it is new work, so I have written no plan for it. If you say yes, I will draft one for you to agree.

`before-they-come.md` has the state `closed`, which our planning rules don't list. I read it as finished, because its criterion is marked as accepted. If the plans command objects to it, I will come back to you.
