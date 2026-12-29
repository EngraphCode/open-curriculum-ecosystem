I've written the plan as one new file, and no other file changes. It is `active`, third and last under its initiative, but **no work starts under it until you agree to the text**.

**New file: `.agent/plans/tiers/strategic-plans/shown-before-lent.md`**

```markdown
---
id: new
type: StrategicPlan
title: Shown and tried before it goes home
version: new
state: active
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
        shows: the answers of these first-time borrowers, each asked by the helpers at the desk on return whether they used the tool, for one month
stopping_criteria:
  - id: new
    text: It ends if, after two months, as many of the tools lent to first-time borrowers come back unused as before it began.
---

# Shown and tried before it goes home

Whoever borrows a kind of tool for the first time will first learn at the library how to handle it. They are shown how it is used, and then try it there once themselves. Only after that does it go home with them. This holds for every kind of tool, and for each kind that is new to the member. Somebody who has borrowed that kind before takes it home as they do now.

## Why

Our own reading: some tools come back unused because the member has never handled one and is afraid to begin. Good order and sharp edges do not help there. As long as nobody shows these members, they carry tools home and back for nothing.

## Outcome

First-time borrowers dare to begin at home, and do not leave the tool lying.

Open, for the owner: how many of the tools that first-time borrowers take home come back unused now? The one in four that the initiative names is for all tools. The stopping criterion compares with this number, so it has to be known before the first member is shown a tool.

## Who gains

- **A member who borrows a kind of tool for the first time**
  - **When:** They need it for a job at home, and have never held one.
  - **Value:** Do the job that they borrowed it for.
  - **Happened:** On Saturday 26 December 2026 a member brought the router back without having switched it on. Nobody had shown them how it is used, and they did not dare to begin.

## Impact

Our own reading: repairs that were put off for want of confidence get done, and members take on work that they used to leave to others.
```

**What I need from you**

1. **Do you agree to this text?** If you do, tell me, and I'll give you the lines that record your yes and its time. Nobody but me has reviewed it yet.
2. **How many tools lent to first-time borrowers come back unused now?** Your rule for dropping the plan depends on that number, and the files only give one in four for all tools. If nobody knows, have the helpers ask at the desk before the first showing, because it can't be counted afterwards.

**Worth knowing**

- **The target may be modest.** One in four unused means about three in four are used already, so eight in ten is a small step if first-time borrowers are like everyone else. If they do much worse now, it is a real one. The initiative itself asks for nine in ten. I kept your eight.
- **Some of the reasoning is mine.** You told me about one member. That others bring tools back for the same reason is my conclusion, and so is the impact, so both are marked `Our own reading:`.
- **Mr Adeyemi is not named.** The plan says "a member", since it doesn't need the name.

**After you save it**

- **Fill in the ids and check the plan:** leave each `new` as it is. Whoever looks after the repository runs `pnpm agent-tools:plans --stamp`, which writes the ids and the version, then `pnpm agent-tools:plans` to check the plan. I have run neither.
- **Link your request:** I found no register of requests in this copy. If yours has an entry for this one, send me its id and I'll give you the lines to add.
