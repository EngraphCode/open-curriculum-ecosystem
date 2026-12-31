**Nothing else changes:** the link runs from this plan up to the initiative.

`.agent/plans/tiers/strategic-plans/shown-before-lent.md`

```markdown
---
id: new
type: StrategicPlan
title: First-time borrowers try the tool here first
version: new
state: active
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
        shows: the answers of these borrowers, each asked by the helpers at the desk when the tool comes back, for one month
stopping_criteria:
  - id: new
    text: It ends if, after two months, the tools of first-time borrowers come back unused as often as before it began.
---

# First-time borrowers try the tool here first

Whoever borrows a kind of tool for the first time will be shown at the library how it is used, and will try it there once before it goes home with them.

## Why

On Saturday 26 December 2026 a member brought a router back without having switched it on. They had never held one, nobody had shown them how it is used, and they did not dare to begin. Our own reading: others who are new to a tool stop at the same point, and a tool that runs well and is sharp does not help them past it.

## Outcome

First-time borrowers use at home what they have tried at the library. Whoever has borrowed that kind of tool before takes it home as now.

Open, for the owner: how often do the tools of first-time borrowers come back unused now? The one in four that the initiative gives is for all loans, and the stopping criterion needs the figure for these alone.

## Who gains

- **A member who has never borrowed this kind of tool**
  - **When:** They are at home with it, and nobody is there to ask.
  - **Value:** Begin without fear, and do the job that they borrowed it for.
  - **Happened:** The member with the router did not dare to begin, and brought it back.

## Impact

Our own reading: people take on jobs that they would have left alone, because a tool that is new to them no longer puts them off.
```

**The plan is ready for your yes, and work under it waits for that.** It is `active`, third and last under the initiative, with an appetite of two delivery plans. I could not run the plans check, and nobody else has reviewed it.

**Do you agree to this text?** If so, add these lines above the closing `---`, with the time of your yes in `at`:

```yaml
agreed:
  id: new
  at:
  version: new
```

After saving, and again after adding those lines, have someone run `pnpm agent-tools:plans --stamp`, then `pnpm agent-tools:plans`, in the full repository. The first replaces each `new` with a real id or version, and the second checks the plan.

**What you should know:**

- **The figure for "now" is missing.** You can get it without delay: from today, the helpers ask everyone who brings back a first-time loan made before the showings began. Someone has to note which loans are first-time ones.
- **This makes six active strategic plans, and the guide is five.** That stops nothing. All five others are agreed, and I found none that already does this. The helpers' time is the main risk: they also have the sharpening, the evening desk and the list. The sharpening plan ends if they cannot keep up for two months.
- **It overlaps with "Machines that work at home".** That plan sees that a machine runs and has its parts, and this one that the borrower can handle it. A first-time loan of a machine counts in both, so a better figure there may come from either.
- **The register of your requests is not in this copy.** If this request has an id there, it should be added under `requests`. That needs no new yes.

I left Mr Adeyemi's name out of the plan, since the story is clear without it.
