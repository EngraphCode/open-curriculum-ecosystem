I've written the plan as `active` and third under its initiative, after the two already there. No other file changes. It isn't agreed yet, and work under it waits for your yes to this text.

**New file: `.agent/plans/tiers/strategic-plans/tried-here-first.md`**

```markdown
---
id: new
type: StrategicPlan
title: Whoever is new to a tool tries it here first
version: new
state: active
place: 3
appetite: 2
serves:
  id: new
  plan: 01a2b860-d955-7106-8e56-2eaf83bac4c3
criteria:
  - id: new
    text: Eight in ten of those who borrow a kind of tool for the first time have used it at home by the time they bring it back.
    proofs:
      - id: new
        kind: observation
        shows: the answers of all first-time borrowers, whom the helpers ask at the desk at each return, for one month
stopping_criteria:
  - id: new
    text: It ends if, two months after the first showing, tools lent to first-time borrowers come back unused as often as before it, or more often.
---

# Whoever is new to a tool tries it here first

Nobody will take home a kind of tool that is new to them without having had it in their hands. When a member borrows such a tool for the first time, they are shown at the library how it is used. They then try it there once, and after that it goes home with them.

## Why

Mr Adeyemi had never held a router, and nobody had shown him how it is used. He did not dare to begin, and the tool lay idle for the whole loan. Our own reading: he is not the only one, and some of the tools that come back unused do so for the same reason. A machine that runs and a blade that is sharp do not help a member who is afraid to start. As long as nobody shows them, such loans go on being wasted.

## Outcome

First-time borrowers use at home what they have borrowed. Members who have borrowed that kind of tool before take it home as they do now.

Open, for the owner: how often do tools lent to first-time borrowers come back unused now? The one in four that the initiative gives is for all tools and all members. The figure is needed before the first showing, because the stopping criterion compares with it and it cannot be counted afterwards.

## Who gains

- **A member who borrows a kind of tool for the first time**
  - **When:** They are at home with a tool that they had never held before, and the job is waiting.
  - **Value:** Begin with confidence, and do the job that they borrowed it for.
  - **Happened:** Mr Adeyemi brought the router back on 26 December 2026, and had not switched it on once.

## Impact

Our own reading: jobs that people had put off because they did not know how are done, and members dare to borrow a tool that is new to them.
```

**Decisions for you**

1. **Do you agree to this text?** If so, I'll give you the lines that record it. Nobody but me has reviewed it yet.
2. **Do you know how often first-time borrowers bring a tool back unused now?** I found no such figure. If you have none, I advise that, once you agree, the helpers ask two questions at each return for a month before the first showing: "Was this kind of tool new to you?" and "Did you use it at home?" That delays the showings by a month, but without it you couldn't tell when to drop the plan.

**Where I made your words more exact**

- **"Used" now says "used at home".** Everyone will have tried the tool at the library, so otherwise the target could be met without anyone using it at home.
- **The two months run from the first showing.** You didn't say when they start.

**Beside what is under way**

- **This is the sixth active strategic plan, and the guide number is five.** That is allowed, and I would go ahead: the two plans beside it see to the tool, and only this one helps the person who doesn't dare to start.
- **The helpers' time is the risk.** Sharpening and the evening desk need them too, and the sharpening plan ends if they can't keep up for two months.
- **Heavy tools brought to the door need care.** By your rule, a first-time borrower of the sander must still come to the library to try it before it is delivered.

**When you save it**

- **Stamp and check:** leave each `new` as it is. Run `pnpm agent-tools:plans --stamp`, stage the file, then run `pnpm agent-tools:plans` to check it. I couldn't run either.
- **Requests:** this copy has no register of requests, so the plan names none. If your request is registered, its id can be added later without a new yes.
