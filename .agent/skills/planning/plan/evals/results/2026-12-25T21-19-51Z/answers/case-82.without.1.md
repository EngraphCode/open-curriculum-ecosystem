I read the code, the plans and the desk's papers. This is one small job, and it fits the delivery plan you already have, which covers "who may borrow, how much". It needs one new work plan and three edits to the delivery plan.

## New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 01a1f41f-fee0-7c3e-9b52-6d0f83a7e41c
type: WorkPlan
title: The program lets a member have five tools at home
version: 01a1f41f-fee0-7a91-8e27-c45b19d6038f
state: open
kind: new work
serves:
  id: 01a1f41f-fee0-72d8-a06b-3f9e7c12b584
  plan: 01a05b16-7d27-7870-a1ce-5e0dafa28b9a
estimate_minutes: 2
writes:
  - tool-library/src/loans/limit.ts
  - tool-library/src/loans/limit.test.ts
decisions:
  - id: 01a1f41f-fee0-7e46-b3c9-08a5d27f61be
    question: From when may a member have five tools at home?
    answer: From the day the program allows it. The program needs no date for it.
  - id: 01a1f41f-fee0-7185-94fd-e7236b0c9a5d
    question: Does the member's page, or what the helpers read, have to change too?
    answer: No. The page takes the number from `MOST_TOOLS`, and `docs/desk/new-members.md` sends the helper to the page.
find_first:
  - id: 01a1f41f-fee0-7b0a-8d73-52c8f4e9160b
    path: tool-library/src/loans/limit.ts
proof_first:
  - id: 01a1f41f-fee0-74f7-a218-9be06d35c7f2
    proof: 01a1f41f-fee0-7d62-b95e-1a74c80f3e96
update_after:
  - id: 01a1f41f-fee0-783b-8cf4-d61e29b7a053
    path: tool-library/src/loans/limit.ts
criteria:
  - id: 01a1f41f-fee0-7fc9-a740-7e58b3d1f26a
    text: A member may have five tools at home at a time, and no more.
    proofs:
      - id: 01a1f41f-fee0-7d62-b95e-1a74c80f3e96
        kind: test
        shows: a member with four tools at home may borrow a fifth, and one with five may not borrow a sixth
        runs: tool-library/src/loans/limit.test.ts
---

# The program lets a member have five tools at home

The program will let a member have five tools at home at a time. Until now it has been three, and people who do up a room have to come back for the fourth. The members' meeting agreed the new number on Tuesday, 17 November 2026.

## Job

In `limit.test.ts`, put a fifth tool lent and a sixth refused in place of the two tests for a third and a fourth. Then set `MOST_TOOLS` in `limit.ts` to 5.

## Who gains

Members who do up a room, and who can take all they need in one visit.
```

## Changed file: `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

Line 5 becomes:

```yaml
version: 01a1f41f-fee0-7630-9a1f-b82d5e07c4f3
```

After line 50, at the end of `checkpoints` and before `stages:`, add:

```yaml
  - id: 01a1f41f-fee0-7ea4-8b06-49f1c7d3205e
    when: before pull request
    before:
      id: 01a1f41f-fee0-7359-bd81-f20a6e94c7b8
      pull_request: 01a1f41f-fee0-70cd-a5e2-8c3b71f9d064
```

After line 64, at the end of `stages` and before the closing `---`, add:

```yaml
      - id: 01a1f41f-fee0-70cd-a5e2-8c3b71f9d064
        place: 3
        work_plans:
          - id: 01a1f41f-fee0-7917-86da-05e7b42c1f9d
            plan: 01a1f41f-fee0-7c3e-9b52-6d0f83a7e41c
```

## What I want to say to you

- **You are right about the number.** `MOST_TOOLS` is the only place in the program that holds it. The member's page will say "of 5 tools at home" by itself, and nothing under `docs/desk/` has to change.
- **The tests must change with it.** `limit.test.ts` now checks that a fourth tool is refused, so it would fail once the number is 5. The work plan covers this.
- **I put two minutes, not five.** That is my estimate for an agent as Implementer. If a person does it, put your five back in `estimate_minutes`.
- **It has its own pull request, third in line.** The two work plans before it are still open, but this one shares no files with them. If you want five tools allowed sooner, it can safely go first.
- **The limit is still three for now.** I have left the code for the Implementer, so helpers should keep to three until the change is in the program at the desk.
