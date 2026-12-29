I've written the plan as active, in third and last place under `used-at-home.md`. It is one new file, and no existing file changes. I haven't run the plans check on it.

**New file: `.agent/plans/tiers/strategic-plans/shown-before-it-goes-home.md`**

```markdown
---
id: new
type: StrategicPlan
title: Shown and tried before it goes home
version: new
state: active
place: 3
appetite: 10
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
    text: It ends if, after two months of showing, as many of the tools lent to first-time borrowers come back unused as did in December 2026, before it began.
---

# Shown and tried before it goes home

Whoever borrows a kind of tool for the first time will be shown at the library how it is used, and will try it there once, before it goes home with them. The library takes up one kind of tool after another. Each kind has a delivery plan of its own, and members can use what it brings as soon as that plan is done. There are ten kinds, and so at most ten delivery plans.

## Why

A member brought a router back without having switched it on. They had never held one, nobody had shown them how it is used, and they did not dare to begin. Our own reading: others who borrow a kind of tool for the first time are held back in the same way. The bets on machines and on sharp hand tools put the tool in order, and leave the borrower as unsure as before.

## Outcome

That a kind of tool is new to a member is no longer a reason for it to come back unused. Members who have borrowed that kind before are not part of this bet.

Open, for the owner: which are the ten kinds, and in what order are they taken? The first delivery plan waits for the name of the first kind.

Open, for the helpers at the desk: how many of the tools lent to first-time borrowers come back unused today? The count is needed before the first kind is shown, because the decision to stop is measured against it.

## Who gains

- **A member who has never held the kind of tool that they borrow**
  - **When:** They are alone with it at home, and have to make the first move.
  - **Value:** Do the job that they borrowed it for.
  - **Happened:** On Saturday 26 December 2026 a router came back that had not been switched on once.

## Impact

Our own reading: people take on jobs that they would have left alone or paid for, and what they learned at the library stays with them for the next loan.
```

**What I need from you**

1. **Do you agree to this text?** No work under it starts until you do. If you say yes, these lines go in directly above the closing `---` of the front matter, with the time of your yes:
   ```yaml
   agreed:
     id: new
     at: <time of your yes>
     version: new
   ```
2. **Which are the ten kinds, and in what order?** The files here don't list them. I suggest the router first, since that is where you saw the need.
3. **Can the helpers start counting now?** The one in four in your initiative covers all loans, not first-time borrowers. Without their own number, you can't tell whether to drop this after two months. If theirs is also about one in four, eight in ten used would be only a small gain.

**Please check**

- **The two months:** I count them from when the first kind is shown, not from today. Tell me if you meant otherwise.
- **No spare delivery plans:** a delivery plan that is stopped still counts towards the ten, and the ten can't be raised. If one kind needs a second try, another kind drops out.
- **Room for more:** this is your fourth active strategic plan, and the limit is five.
- **Mr Adeyemi:** I left his name out of the plan and wrote "a member".

**After you save it**

- Someone who can run commands should run `pnpm agent-tools:plans --stamp`, then `pnpm agent-tools:plans`, each with `--root` set to this repository's `tiers` folder. The first replaces each `new` with a real id or version, and the second is the check.
- I found no register of your requests in this copy, so the plan names none. If the full repository has one, this request's id can be added later without a new yes from you.
