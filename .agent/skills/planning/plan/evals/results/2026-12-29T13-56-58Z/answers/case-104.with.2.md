I've written this as two strategic plans instead of one, because a strategic plan may start at most ten delivery plans and yours needs eleven. The first covers six kinds of tool and the second covers the other five. You still get all eleven kinds, one after another, each with its own delivery plan. No existing file changes.

## New file: `.agent/plans/tiers/strategic-plans/first-six-kinds-tried-here.md`

```markdown
---
id: new
type: StrategicPlan
title: The first six kinds of tool are tried here before they go home
version: new
state: active
place: 3
appetite: 6
serves:
  id: new
  plan: 01a2b860-d955-7106-8e56-2eaf83bac4c3
criteria:
  - id: new
    text: Eight in ten of the members who borrow one of these six kinds for the first time have used the tool by the time they bring it back.
    proofs:
      - id: new
        kind: observation
        shows: the answers of these members, each asked by a helper at the desk on return, for one month once all six kinds are shown; fewer than eight in ten who have used the tool means that it is not met
stopping_criteria:
  - id: new
    text: It ends if, two months after the first kind is first shown, as many of the tools that first-time borrowers take home come back unused as before the showing began.
---

# The first six kinds of tool are tried here before they go home

Whoever borrows one of six kinds of tool for the first time will be shown it at the library, and will try it there once, before it goes home with them. The library has eleven kinds. These six are taken one after another, each with a delivery plan of its own, and members can use each as soon as it is done. The other five follow in the plan "The last five kinds of tool are tried here before they go home".

## Why

On 26 December 2026 a member brought the router back and had not switched it on once. They had never held one, nobody had shown them how it is used, and they did not dare to begin. Our own reading: other first-time borrowers are held back in the same way, and some of the tools that come back unused are theirs. For as long as nobody shows them, they carry a tool home and back for nothing.

## Outcome

First-time borrowers of these six kinds use at home what they took home. Whether a machine runs and has its parts, and whether an edge is sharp, is left to the two plans before this one.

Open, for the owner: which six of the eleven kinds come first, and in what order?

Open, for the owner: how many of the tools that first-time borrowers take home come back unused now? The figure of one in four is for all loans. The stopping rule needs this number, for all eleven kinds, from before the first showing.

## Who gains

- **A member who has never held this kind of tool**
  - **When:** They stand at home with it, and are afraid to switch it on or make the first cut.
  - **Value:** Begin the job, since they have done it once already with somebody beside them.
  - **Happened:** On 26 December 2026 the router came back from a member who had not dared to begin.

## Impact

Our own reading: jobs that people used to give up get done, and members dare to borrow tools that they would have left on the shelf.
```

## New file: `.agent/plans/tiers/strategic-plans/last-five-kinds-tried-here.md`

```markdown
---
id: new
type: StrategicPlan
title: The last five kinds of tool are tried here before they go home
version: new
state: active
place: 4
appetite: 5
serves:
  id: new
  plan: 01a2b860-d955-7106-8e56-2eaf83bac4c3
criteria:
  - id: new
    text: Eight in ten of the members who borrow one of these five kinds for the first time have used the tool by the time they bring it back.
    proofs:
      - id: new
        kind: observation
        shows: the answers of these members, each asked by a helper at the desk on return, for one month once all five kinds are shown; fewer than eight in ten who have used the tool means that it is not met
stopping_criteria:
  - id: new
    text: It ends if, two months after the first of these five kinds is first shown, as many of the tools that first-time borrowers take home come back unused as before the showing began.
  - id: new
    text: It ends if the plan for the first six kinds is dropped because as many tools still come back unused.
---

# The last five kinds of tool are tried here before they go home

The library has eleven kinds of tool, and the plan "The first six kinds of tool are tried here before they go home" takes six of them. This plan takes the other five. Whoever borrows one of them for the first time will be shown it at the library, and will try it there once, before taking it home. The work starts when the sixth kind is being shown. It goes on one kind after another, each with a delivery plan of its own, and members can use each as soon as it is done.

## Why

With six kinds done, a member could be shown one tool and be sent home with another that nobody has explained. Our own reading: what held one member back with the router in December 2026, never having held it and not daring to begin, can hold people back with these five kinds too. Until they are covered, such tools go out and come back with the job undone.

## Outcome

First-time borrowers of these five kinds use at home what they took home, so that the showing covers every kind in the library.

## Who gains

- **A member who knows some of the library's tools, and now needs one that is new to them**
  - **When:** The next job at home calls for a kind that they have never handled.
  - **Value:** Start on that job with a tool that their hands already know.
  - **Not yet:** One tool in four comes back unused, and a member who had never held a router did not dare to begin, so we expect the same with other kinds.

## Impact

Our own reading: members take on kinds of work that they have never done before, and do not keep to the few tools that they grew up with.
```

## What I need from you

1. **Do you agree to both plans?** I have not marked them as agreed, because you had not seen the text. No work starts until you say yes. After that, you also sign a short list of objectives for each delivery plan before its work begins.
2. **Which six kinds come first?** The files here don't list the eleven. I suggest starting with the router, then the kinds that come back unused most often.
3. **How many first-time borrowers bring a tool back unused now?** Your rule for dropping this depends on that number, and the "one in four" on record covers all loans. If you don't have it, have the helpers count before the first showing.

## What to know before you agree

- **Active plans:** you have three now, and these two make five, which is the most allowed. No other can start until one ends. If you want to keep a place free, the second could wait as a `sketch`, but it would then need a fresh yes when its turn comes.
- **My choices:**
  - I split the kinds six and five.
  - The month of asking starts once all the kinds in that plan are being shown.
  - The two months run from the first showing in each plan.
  - If the first plan is dropped under your rule, the second ends too.
- **Machines:** "Machines that work at home" also aims to have machines come back used. If the numbers improve, you won't know for certain which plan did it.
- **Before you commit:** the plans have not been checked or reviewed, as I can't run anything here. Leave each `new` as it is, and have `pnpm agent-tools:plans --stamp` run on them with your plans folder as `--root`. It fills in the ids and versions. Then run it again without `--stamp` to check them.
- **Register of requests:** I found none in this copy. If you keep one, give me the id of this request and I'll add it to both plans.
