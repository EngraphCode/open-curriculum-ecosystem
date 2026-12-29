I've written the plan as a `sketch`, not `active`, because five strategic plans are already active and five is the limit. Going past it is your decision. No work starts under the plan until you have settled that and agreed the text.

**New file:** `.agent/plans/tiers/strategic-plans/shown-and-tried-first.md`

```markdown
---
id: new
type: StrategicPlan
title: First-time borrowers try the tool here first
version: new
state: sketch
place: 3
appetite: 2
serves:
  id: new
  plan: 01a2b860-d955-7106-8e56-2eaf83bac4c3
criteria:
  - id: new
    text: Eight in ten of those who borrow a kind of tool for the first time have used it by the time they bring it back.
    proofs:
      - id: new
        kind: observation
        shows: the answers of these first-time borrowers, each asked by the helpers at the desk on bringing the tool back, for one month
stopping_criteria:
  - id: new
    text: It ends if, after two months, as many of the tools lent to first-time borrowers come back unused as did in December 2026, before it began.
---

# First-time borrowers try the tool here first

Whoever borrows a kind of tool for the first time will learn to handle it before it goes home with them. They are shown at the library how it is used, and then try it there once themselves.

## Why

On Saturday 26 December 2026 Mr Adeyemi brought the router back, and had not switched it on once. He had never held one, nobody had shown him how it is used, and he did not dare to begin. Our own reading: other tools come back unused for the same reason, and will go on doing so however well they run and however sharp they are, for as long as nobody shows a new borrower how to start.

## Outcome

People new to a kind of tool dare to begin with it at home.

Open, for the owner: how many of the tools lent to first-time borrowers come back unused now? The one in four that the initiative gives is for all tools. The stopping criterion needs the number for these borrowers, taken before the first of them is shown a tool.

## Who gains

- **A member who has never handled the kind of tool they are borrowing**
  - **When:** They are at home with it, alone, and the job is waiting.
  - **Value:** Do the job that they borrowed it for.
  - **Happened:** Mr Adeyemi had the router at home in December, and brought it back without having begun.

## Impact

Our own reading: jobs that people would have given up, or left to somebody else, get done, and members go on to borrow kinds of tools that they would not have dared to ask for.
```

No other file changes. The new plan points up to `used-at-home.md`, and its place is 3, after the machines and the sharp hand tools.

**I need three things from you:**

1. **May this be a sixth active plan?** The five are machines at home, sharp hand tools, the list, heavy tools to the door and the evening desk. You said "now, beside what is under way", so I take it you want six, but you may not have had the limit in mind. If the helpers have the time, I would go to six. If not, tell me which of the five should give way.
2. **Do you agree to the text as it stands?** If you say yes to both, I will give you the lines that make it active and record your agreement.
3. **How many tools lent to first-time borrowers come back unused now?** We only have one in four for all tools. Without this number, you could not tell after two months whether to drop the plan. If nobody knows, the helpers could ask at the desk for a few weeks before the showing starts. It also tests your target: if these borrowers already do as well as everyone else, about 75 in 100 use the tool, and eight in ten would be a small gain.

**Before you commit it:** I could not run the plans check here. Leave each `new` as it is, and have `pnpm agent-tools:plans --stamp` run in the full repository. It fills in the ids and the version, and the plans check should then be run too.

This copy also has no register of your requests. If you keep one and this request is in it, send me its id and I will add it to the plan.
