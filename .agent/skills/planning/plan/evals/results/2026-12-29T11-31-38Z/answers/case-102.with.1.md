I've written the plan as a `sketch`, not as `active`, because five strategic plans are already active and five is the most allowed at once. Only you can decide what happens about that. No other file changes.

**New file: `.agent/plans/tiers/strategic-plans/shown-before-lent.md`**

```markdown
---
id: new
type: StrategicPlan
title: First-time borrowers try the tool here
version: new
state: sketch
place: 3
appetite: 2
serves:
  id: new
  plan: 01a2b860-d955-7106-8e56-2eaf83bac4c3
criteria:
  - id: new
    text: Eight in ten of the members who borrow a kind of tool for the first time have used it by the time they bring it back.
    proofs:
      - id: new
        kind: observation
        shows: the answers of all first-time borrowers, whom the helpers ask at the desk at each return, for one month
stopping_criteria:
  - id: new
    text: It ends if, after two months, as many of these tools come back unused as before it began.
---

# First-time borrowers try the tool here

Whoever borrows a kind of tool for the first time will be shown at the library how it is used. They then try it there once themselves, and only after that does it go home with them.

## Why

Our own reading: some tools come back unused because the member has never handled one and is afraid to begin. Mr Adeyemi had never held a router, nobody had shown him how it is used, and he did not dare to switch it on. The other plans of this initiative see to the tools, and none of them helps the person who has to use one. Until somebody does, a tool in perfect order can still lie untouched for a whole loan.

## Outcome

Members begin at home with a tool that they have already had in their hands. Those who have borrowed that kind before take it home as they do now.

Open, for the owner: how many of the tools that go to first-time borrowers come back unused now? The one in four that is known is for all tools. Without this number nobody can tell whether the plan should be dropped, so it has to be counted before the first showing.

Open, for the owner: who shows the tools, and at which hours?

## Who gains

- **A member who has never handled this kind of tool**
  - **When:** They have a job to do at home, and do not dare to start the tool.
  - **Value:** Do the job that they borrowed it for.
  - **Happened:** On Saturday 26 December 2026 Mr Adeyemi brought the router back, and had not switched it on once.

## Impact

Our own reading: people take on jobs at home that they would have left undone, and a tool that once frightened them is one that they will borrow again.
```

**What I need from you**

1. **What should make room for it?** The five active plans are machines, sharp hand tools, evening desk, heavy tools to the door, and the list of tools. I suggest this one starts when the first of those ends, and that the helpers count the unused returns in the meantime. If you don't want to wait, you could stop one or allow a sixth for now. I would look at the list of tools first, as it is last in your second-priority initiative. I can't see how far along any of them is, because the delivery plans are not in this copy.
2. **How many first-time borrowers bring a tool back unused now?** If it is one in four, as for all tools, then about 75 in 100 already use theirs, and your target of eight in ten is only a small step up. You may then want a higher one. I have kept yours.
3. **Who shows the tools, and when?** The helpers may already be taking on the sharpening and the evenings.

**Before work starts**

- **Your agreement:** I have not marked the plan as agreed. That needs your yes to this text once it has been reviewed, and another yes when it goes from `sketch` to `active`.
- **Ids and check:** I could not run the check. After you save the file, someone needs to run `pnpm agent-tools:plans --stamp`, which replaces each `new` with a real id or version, and then `pnpm agent-tools:plans`.
- **Your request:** the register of requests is not in this copy, so the plan does not link to yours. If it has an id there, send it to me and I will give you the lines to add.

The reasons marked "Our own reading" are mine, drawn from what you told me about Mr Adeyemi. Please correct them if they are wrong.
