Raising the limit to five is one job and one work plan. It belongs to the live delivery plan, which already covers how much a member may borrow. Save one new file and change one. I have run nothing.

**New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`**

```markdown
---
id: 01a1f41f-fee0-7c3e-9b52-6d0f83a7e41c
type: WorkPlan
title: A member may have five tools at home
version: 01a1f41f-fee0-7d18-a4c6-91be2f5073da
state: open
kind: new work
serves:
  id: 01a1f41f-fee0-72b9-8f03-5ae81c64d7b2
  plan: 01a05b16-7d27-7870-a1ce-5e0dafa28b9a
estimate_minutes: 2
writes:
  - tool-library/src/loans/limit.ts
  - tool-library/src/loans/limit.test.ts
  - tool-library/docs/desk/new-members.md
decisions:
  - id: 01a1f41f-fee0-7e65-b210-38c7f9ad046e
    question: Does the member's page need a change of its own?
    answer: No. `src/desk/member-page.ts` takes the number from `MOST_TOOLS`.
find_first:
  - id: 01a1f41f-fee0-7147-9d8a-e60b52f3c91f
    path: tool-library/src/loans/limit.ts
proof_first:
  - id: 01a1f41f-fee0-7f8c-86e1-074da9b35c2e
    proof: 01a1f41f-fee0-73d0-ab49-f1826e7c0b95
update_after:
  - id: 01a1f41f-fee0-7b2a-9c74-4de50f18a637
    path: tool-library/docs/desk/new-members.md
criteria:
  - id: 01a1f41f-fee0-7056-8a3d-b97c21e4f508
    text: A member may have five tools at home at a time, and not a sixth.
    proofs:
      - id: 01a1f41f-fee0-73d0-ab49-f1826e7c0b95
        kind: test
        shows: a member with four tools at home may borrow one more, and a member with five may not
        runs: tool-library/src/loans/limit.test.ts
  - id: 01a1f41f-fee0-79e3-b5f8-2c60d48a1e7b
    text: A helper who takes in a new member reads that five tools may be at home at a time.
    proofs:
      - id: 01a1f41f-fee0-7492-90bc-d35f7a08e6c1
        kind: observation
        shows: the line about tools at home in docs/desk/new-members.md says five
---

# A member may have five tools at home

A member will be able to have five tools at home at a time. Until now it has been three, and people who do up a room have to come back for the fourth. The members' meeting agreed the new number on 17 November 2026, to hold from the day the program allows it.

## Job

Change the two tests so that a fifth tool is lent and a sixth is not. Then set `MOST_TOOLS` to 5, and write "five" for "three" in what helpers tell a new member. All of it goes out together, so that the desk and the program say the same.

## Who gains

Members who do up a room, who can take all they need in one visit.
```

**Changed file: `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`**

Line 5 becomes:

```yaml
version: 01a1f41f-fee0-7ac7-8b32-60f9d17e3c84
```

At the end of `checkpoints`, directly before `stages:`, add:

```yaml
  - id: 01a1f41f-fee0-7835-a96e-1fb4c70d52e9
    when: before pull request
    before:
      id: 01a1f41f-fee0-7d6b-8c20-a5e39f7146bd
      pull_request: 01a1f41f-fee0-7a94-8e17-c25b70d9f368
```

At the end of `stages`, directly before the closing `---`, add:

```yaml
      - id: 01a1f41f-fee0-7a94-8e17-c25b70d9f368
        place: 3
        work_plans:
          - id: 01a1f41f-fee0-7621-b7d5-08ec4a93f15d
            plan: 01a1f41f-fee0-7c3e-9b52-6d0f83a7e41c
```

**What you should know**

- **More than the number changes.** The tests in `limit.test.ts` hold the old limit, and `docs/desk/new-members.md` tells helpers to say "three tools". Both are in the plan.
- **The program may not stop anyone at the limit.** In the files here, only the tests call `mayBorrow`. The member's page will say "of 5", but the loan page checks nothing. That is already so with three, and I left it out of this job. If you want the program to refuse a sixth tool, that needs its own work plan.
- **It stands third, after the two open work plans.** It has its own pull request and needs nothing from the other two, so you can have it taken first if you like.
- **I put two minutes, not five.** That assumes an agent is the Implementer. If a person does it, put your five in `estimate_minutes`.
- **I wrote the ids by hand,** using the time you gave, because I cannot run a generator here. The versions already in the plans carry a later time than your clock, which matters only if something sorts by them.
