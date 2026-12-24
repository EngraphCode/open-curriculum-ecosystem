## 1. Files

**New: `.agent/plans/tiers/work-plans/shelf-page.md`**

```markdown
---
id: 3b7e5c1a-92d4-4f68-8a1e-6d0c4b9f27e3
type: WorkPlan
title: The website shows again which tools are on the shelf
number: 13
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
takes_slot_of: 214fa82d-a8c7-49d5-a026-52095248d139
kind: bug fix
criteria:
  - id: "#c1"
    text: The page shows a tool as on the shelf when the desk's list has it there, and as out when it is out, with dates written in the old way or the new.
    proofs:
      - kind: test
        shows: the cases with dates in the old way pass before and after the repair, and those with dates in the new way fail before it and pass after it
  - id: "#c2"
    text: The live page says the same as the desk's own list.
    proofs:
      - kind: measurement
        shows: ten tools on the shelf and ten that are out, or all there are if fewer, read on the live page and set against the desk's list, with no difference
reviews:
  - perspective: Did the behaviour work before and fail now, does the change restore it and no more, and was nothing moved to fit a limit that should not have been?
    reviewer: Code Reviewer
    moment: before its pull request opens
  - perspective: Is each criterion met, with its proof run as it is written?
    reviewer: Reviewer who did none of the work
    moment: after the repair is live, and before the work is called done
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    path: src/shelf/page.test.ts
estimate_minutes: 8
---

# The website shows again which tools are on the shelf

The website's page of the shelf will again show which tools are in and which are out. Since last night it has shown every tool as out, so members stay at home although the tools are there. The company that runs the database now writes dates in another way, and the page does not understand them. The page will be taught to read the new way as well as the old, with a test for each.

## Job

1. Write the tests under "Proof first", and see them pass and fail as it says.
2. Change how `src/shelf/page.ts` reads a date, so that it understands both ways of writing it.
3. Run the new tests and those that were there before.

## Inputs

- `src/shelf/page.ts`, which has not been changed since March.
- One date as the database writes it now, copied from a real answer, and one as it wrote it until yesterday.
- What the page was accepted to do: criterion 1 of [Members know before they come](../strategic-plans/before-they-come.md), that a member sees before leaving home whether a tool is on the shelf.
- The page was right at noon on 2026-11-18 and is wrong on 2026-11-19. It also fails on the commit from which [the plan for booking](../delivery-plans/no-waiting-1.md) started.

## Proof first

In `src/shelf/page.test.ts`, a tool that is in and a tool that is out, each with its dates in the old way and in the new. Before the repair, the old way passes and the new way fails: this shows that the page worked and what broke it.

## Who gains

Members, who can again trust the page before they leave home, and the desk, which need not explain it.

## When it stops

It ends if the tests with the new way of writing dates pass before the repair, since the cause is then another one. The Implementer then tells the Coordinator what was seen.

## Settled here

- The page reads both ways, since records written before last night may still have the old one.
- Nothing else on the page changes: the work ends when it does again what it did.
- It has a pull request of its own, so that it waits for no work on booking.
```

**New: `.agent/plans/tiers/delivery-plans/no-waiting-2.md`**

```markdown
---
id: c58f1d07-6ea9-4b32-9c74-10f7ad3e86b5
type: DeliveryPlan
title: The last piece of booking a tool is finished
state: named
place: 2
serves: 6ff0d92e-227d-4b14-ad49-2b033b730a20
advances:
  - "6ff0d92e-227d-4b14-ad49-2b033b730a20#c1"
---

# The last piece of booking a tool is finished

One piece of the work that lets members book a tool on the website will be done here, after the rest. It matters because booking is what takes away the queue at the desk. It was put off on 2026-11-19, before anybody had started it, to make room for an urgent repair of the website's page of the shelf. It will be done as it was already written, once the first plan for booking has ended and its results have been looked at.

## Intent

Takes on the one job below, and leaves the rest of booking to [the first plan](no-waiting-1.md).

- The job that had the `id` 6b8de320-374f-4010-aca5-9b56be899294. Its whole text is in the repository's history, in the file `.agent/plans/tiers/work-plans/no-waiting-1-12.md`, up to the commit that added this page. It waits for the first plan to end and for the step back that follows.
```

**Changes: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`**

The line `6b8de320-374f-4010-aca5-9b56be899294` goes from both places. They will stand:

```yaml
  - - 86e952ad-f773-4469-aee5-9177d1c5fb4e
    - 95a8e414-ab83-4dbf-a4d5-499ba3a5545e
    - 9023af10-7aea-448b-a4b2-f902b3885760
    - 2f3e89fd-14ac-4460-a1ad-a76c6ccbbd77
    - 7dbd0bb7-39c0-4b88-a420-b4f3b4974b1d
pull_requests:
```

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 86e952ad-f773-4469-aee5-9177d1c5fb4e
      - 95a8e414-ab83-4dbf-a4d5-499ba3a5545e
      - 9023af10-7aea-448b-a4b2-f902b3885760
      - 2f3e89fd-14ac-4460-a1ad-a76c6ccbbd77
      - 7dbd0bb7-39c0-4b88-a420-b4f3b4974b1d
edges: []
```

**Goes away: `.agent/plans/tiers/work-plans/no-waiting-1-12.md`** (`id` 6b8de320-374f-4010-aca5-9b56be899294)

No other file changes. `before-they-come.md` stays closed, and its criterion stays accepted.

## 2. Who does what next

1. **The desk**, now: tells members who ask, and wherever it posts news, that the page is wrong and to ring before staying at home.
2. **The free Implementer**, now:
   - Checks that job 12's file has the `id` above, that nobody has taken it, and that no open job has an edge to it. If any of these is not so, they tell me before removing anything.
   - Makes the four file changes in one commit, adding `taken_by` (their role and identifier) and `taken_at` (from the clock) to `shelf-page.md`. Before committing, they stage the plans, run `pnpm agent-tools:plans` and mend each error.
   - Does the repair on a branch of its own from `main`.
3. **The Implementers on 08, 09 and 10** carry on. If one of them has to change `src/shelf/page.ts`, they tell me at once.
4. **Nobody starts 11** until one of the four at work has ended.
5. **The Code Reviewer** reviews the repair as soon as its tests pass. Its pull request then opens, merges and goes live by itself, ahead of `#A` and `#B` if they are still open.
6. **A Reviewer who did none of it** sets the live page against the desk's list. Only then does the Implementer write `closed`, and the desk tells members that the page is right.
7. **I** make the step back after the repair, and tell the owner that job 12 has moved to a second plan and why.

## 3. Reasons

1. This is a bug fix: the page worked yesterday and fails today. It is not maintenance, because the accepted behaviour no longer holds.
2. It is not a fix of `no-waiting-1`'s own work, since it fails on that plan's starting commit too. So it restores the closed plan's accepted criterion.
3. One repair of eight minutes is one work plan. It needs no delivery plan, and the closed plan is not reopened.
4. A bug fix outranks new work, but it still takes a slot. `no-waiting-1` already has twelve, and ended jobs count, so an open job must give way.
5. Jobs 08 to 10 finish what they have in hand. I chose 12 over 11 because it is last in the order. I have not seen either file, hence the check before removal.
6. Stopping 12 would not free its slot, so it leaves the plan. `no-waiting-1` keeps both its criteria, and cannot end until they are met.
7. Three Implementers and this one make four, the most that may run at once, so 11 waits.
