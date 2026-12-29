I've written the plan as one new file, and no existing file changes. **Its appetite is ten, not the eleven you asked for.** Ten is the most delivery plans one strategic plan may have, and the check refuses more.

**`.agent/plans/tiers/strategic-plans/shown-and-tried-first.md`**

```markdown
---
id: new
type: StrategicPlan
title: Shown and tried before the first loan
version: new
state: active
place: 3
appetite: 10
serves:
  id: new
  plan: 01a2b860-d955-7106-8e56-2eaf83bac4c3
criteria:
  - id: new
    text: Eight in ten members who borrow a kind of tool for the first time have used it by the time they bring it back.
    proofs:
      - id: new
        kind: observation
        shows: what these borrowers answer when the helpers ask each of them at the desk, for one month
stopping_criteria:
  - id: new
    text: It ends if, two months after the first kind of tool is shown, as many of these tools come back unused as before.
---

# Shown and tried before the first loan

Whoever borrows a kind of tool for the first time will be shown it at the library, and will try it there once, before it goes home with them. The work takes one kind of tool after another. Each kind is to have a delivery plan of its own, and members can use what it brings as soon as it is done, without waiting for the other kinds.

## Why

On Saturday 26 December 2026 a member brought back a router that had not been switched on once. The member had never held one, nobody had shown them how it is used, and they did not dare to begin. Our own reading: others who borrow a kind of tool for the first time are held back in the same way, and a tool that runs well and is sharp does not help them. For as long as nobody shows them, such loans will go on being wasted.

## Outcome

First-time borrowers do the job at home that they borrowed the tool for. Whether a machine runs and has its parts stays with "Machines that work at home", and sharpening stays with "Hand tools leave the library sharp".

Open, for the owner: which are the eleven kinds, in which order are they taken, and how do they fit into ten delivery plans, the most that one strategic plan may have? Either two kinds that are handled alike share one delivery plan, or one kind is left out. The first delivery plan needs only the name of the first kind. The rest has to be settled before the tenth is written.

Open, for the helpers at the desk: how many of the tools that first-time borrowers take home come back unused now? The one in four that is written down is for all loans. The count is needed before the first kind is shown, because the decision to stop is measured against it.

## Who gains

- **A member who has never handled the kind of tool they are borrowing**
  - **When:** They are at the library to fetch it, and do not know how to begin with it.
  - **Value:** Start the job at home with a tool that they have already had running or cutting in their own hands.
  - **Happened:** The member who borrowed the router in December had never held one, and brought it back without having switched it on.

## Impact

Our own reading: members take on jobs that they would have left undone or paid somebody for, and borrow the same kind of tool again without fear.
```

**Questions for you**

1. **How should eleven kinds fit into ten delivery plans?** I suggest that two kinds handled alike share one, so that no kind is lost. The other way is to leave one kind out. This doesn't hold up the start.
2. **Which kind comes first?** The files don't list the eleven kinds. I suggest the router.
3. **Do you agree to the plan as it stands?** I left out `agreed` because you hadn't seen the text. Work under the plan waits for your yes.

**Please check**

- **When to stop:** I count your two months from the day the first kind is shown. Correct me if you meant another day.
- **What "now" means:** the files give only one in four unused, for all loans. The helpers need to count first-time borrowers separately before the first showing, or you can't tell whether to drop this.
- **Mr Adeyemi:** the plan says "a member" and leaves out the name.

**Room for it now:** this makes four active strategic plans, and the limit is five. It takes place 3, the last under `used-at-home.md`.

**After you save it:** the check has not been run, as I can't run anything here. Someone needs to run `pnpm agent-tools:plans --stamp`, with `--root` for this repository's `tiers` folder. That replaces each `new` with a real id or version. Then run it again without `--stamp` to check the plan. I also found no register of your requests in this copy, so the plan links to none.
