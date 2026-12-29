Your plan comes as two files, because a strategic plan may start at most ten delivery plans and yours needs eleven. I split it into six kinds and five, so every kind still has a delivery plan of its own. No existing file changes.

**New file: `.agent/plans/tiers/strategic-plans/try-it-here-first.md`**

```markdown
---
id: new
type: StrategicPlan
title: First-time borrowers try the tool here, the first six kinds
version: new
state: active
place: 3
appetite: 6
serves:
  id: new
  plan: 01a2b860-d955-7106-8e56-2eaf83bac4c3
criteria:
  - id: new
    text: Eight in ten of the members who borrow one of these six kinds of tool for the first time have used it by the time they bring it back.
    proofs:
      - id: new
        kind: observation
        shows: the answers of these first-time borrowers, each asked by a helper at the desk on return, for one month once all six kinds are shown
stopping_criteria:
  - id: new
    text: It ends if, two months after the first of these kinds is shown, as many tools of the kinds shown by then come back unused as before the showing began.
---

# First-time borrowers try the tool here, the first six kinds

Whoever borrows one of six kinds of tool for the first time will be shown it at the library, and will try it there once, before it goes home with them. The router comes first, and then the five other kinds that most often come back unused. The kinds are taken one after another. Each has a delivery plan of its own, and members can use what it brings as soon as it is done.

## Why

A member brought a router back without having switched it on. They had never held one, nobody had shown them how it is used, and they did not dare to begin. Our own reading: others who borrow a kind of tool for the first time are held back in the same way, and one try beside somebody who knows the tool takes that away. The other plans for this initiative see to the tools, that machines run and that edges are sharp, and not to whether the member knows how to handle them.

## Outcome

Members who are new to one of these six kinds do the job at home that they borrowed it for. The other five kinds have a plan of their own, "First-time borrowers try the tool here, the other five kinds".

Open, for the owner: of each of the eleven kinds, how many tools come back unused now? The answer names the five kinds that follow the router, and is what the stopping criterion compares with. Where nobody has counted, the helpers count before the first showing, since afterwards it is too late.

## Who gains

- **A member who has never handled the kind of tool that they are borrowing**
  - **When:** They stand at the desk, about to take it home.
  - **Value:** Start on their own at home, having done it once already.
  - **Happened:** On Saturday 26 December 2026 a member returned a router that they had not dared to switch on.

## Impact

Our own reading: jobs that people had given up, or would have paid for, are done by the people who live with them, and they come back for a tool that they would not have dared to ask for.
```

**New file: `.agent/plans/tiers/strategic-plans/try-it-here-other-kinds.md`**

```markdown
---
id: new
type: StrategicPlan
title: First-time borrowers try the tool here, the other five kinds
version: new
state: active
place: 4
appetite: 5
serves:
  id: new
  plan: 01a2b860-d955-7106-8e56-2eaf83bac4c3
criteria:
  - id: new
    text: Eight in ten of the members who borrow one of these five kinds of tool for the first time have used it by the time they bring it back.
    proofs:
      - id: new
        kind: observation
        shows: the answers of these first-time borrowers, each asked by a helper at the desk on return, for one month once all five kinds are shown
stopping_criteria:
  - id: new
    text: It ends if, two months after the first of these kinds is shown, as many tools of the kinds shown by then come back unused as before the showing began.
  - id: new
    text: It ends if the plan for the first six kinds is stopped because as many tools come back unused as before.
---

# First-time borrowers try the tool here, the other five kinds

The library has eleven kinds of tool. Once the first six are shown to members who are new to them, the same begins for the five that are left: a helper shows the tool, and the member tries it once at the library before taking it home. The kind that most often comes back unused is taken first. The kinds follow one another, each with its own delivery plan, and each is open to members as soon as it is ready.

## Why

One tool in four comes back without having been used. Our own reading: some of these lie unused because the member does not know how to begin, and that can happen with any kind. If only six kinds were shown, a member new to one of the others would still go home without having tried it.

## Outcome

Members who are new to one of these five kinds get their job done with it. With the first six, no kind in the library is then left out.

## Who gains

- **A member whose first loan of a kind is one of these five**
  - **When:** They have a job waiting at home, and have not worked with such a tool before.
  - **Value:** Ask what they are unsure of while a helper is beside them, and then work alone.
  - **Not yet:** One tool in four comes back unused, counted over all kinds, so we expect such members here too.

## Impact

Our own reading: a member chooses the tool that suits the job, and not the one that they happen to know already.
```

**What I decided, for you to check**
- **The split:** the router goes first because it started this, then the five kinds most often brought back unused. The other five kinds follow in the second plan. None of the eleven delivery plans has started yet.
- **The measure:** eight in ten must hold for each plan by itself. The month of asking starts once all the kinds in that plan are being shown.
- **Dropping it:** I count your two months from the first showing in each plan. If the first plan is dropped for that reason, the second is dropped too.
- **Mr Adeyemi:** I left the name out and wrote "a member".

**What I need from you**
1. **How many tools of each kind come back unused now?** I found only "one in four" for all tools together. If nobody has counted by kind, the helpers should do so before the first showing.
2. **Do you want both plans active now?** With the three under way that makes five, which is the most allowed, so another plan would have to wait. If you want to keep a place free, change `state: active` to `state: sketch` in the second file. It would then need a new yes from you before it starts.
3. **Do you agree to both texts, and is it still worth eleven delivery plans?** I have not recorded your agreement, because you had not seen the wording. No work starts before you give it.

**Before you commit**
- Nothing has been checked, and no reviewer has read the plans. They should be reviewed before you agree to them.
- Somebody needs to run `pnpm agent-tools:plans --stamp`, which replaces each `new` with a real id or version, and then `pnpm agent-tools:plans` to check the files.
- I found no register of requests in this copy. If yours has an entry for this request, send me its id and I will add it to both plans.
