## 1. Files

One new file: `.agent/plans/strategic/delivery/letters-new-address.plan.md`

```markdown
---
type: delivery
title: The letters go out by the service's new address
status: sketch
depends_on: []
---

# The letters go out by the service's new address

Small upkeep, of the class maintenance. Written on 2026-11-19 by the Coordinator.

## Why

Every night the program writes to the members who are late with a tool, through
the service at `https://post.example/v1`. The company that runs the service
wrote on 2026-11-19 that it switches that address off on 15 December 2026.
From then on no letter would go out. The new address,
`https://post.example/v2`, takes the same fields and gives the same answer.

Nothing is broken today: the letters went out in the night before this was written.

## What it keeps

The nightly letters, in use since 2025-09-02 (`CHANGES.md`). Members and
helpers can do nothing afterwards that they could not do before.

## Before it starts

Open, for the owner: where does this upkeep belong? No strategic plan stands
above it, and it does not start before the owner has answered. The answer is
written here, with its date.

It must be merged by 8 December 2026, so that a week is left to mend a fault
while the old address still works.

## Todos

One Implementer, about five minutes, by day and not while the nightly letters
go out. The wait for the letter and for the night is not counted.

1. Search the repository for `post.example/v1`. On 2026-11-19 it stood in code
   only in `src/letters/send.ts`. If it stands in other code too, stop and tell
   the Coordinator.
2. In `src/letters/send.ts`, make line 3
   `const SERVICE = 'https://post.example/v2';` and change nothing else there.
3. From the branch, send one letter with `send` to the desk's own address, which
   the helpers give. Its text says that it is a trial, and it holds nothing
   about any member. Commit no script for this.
4. Add to `CHANGES.md`, with the date of the change: "The letters to members
   who are late go out by the service's new address. Nothing changes for members
   or helpers."
5. Open a pull request. Give the service's answer to the trial letter in it, say
   that it is upkeep of the class maintenance, and include this exact line:
   `Small upkeep: goes ahead without an agreement of its own.`

The Code Reviewer reads it before it is merged.

## Criteria

- **The new address takes our letters.** Proof: the service answers the trial
  letter with a number, and the letter reaches the desk. An error text in place
  of a number fails this: `send` returns whatever text comes back, and does not
  itself report an error.
- **The nightly letters go out by the new address.** Proof: after the first
  night on which the changed program had a letter to send, the Coordinator sees
  that the service answered each letter with a number.
- **No code uses the old address.** Proof: the search of step 1 finds it in no
  code.

## If it fails

Put `https://post.example/v1` back in line 3, which works until 15 December,
and tell the Coordinator. Letters that did not go out are sent again.

## Out of scope

Text messages to a telephone. They would let members get something that they
cannot get now, so they are new work and no part of this upkeep.
```

No other file changes now. `src/letters/send.ts` and `CHANGES.md` change only when the plan is carried out.

## 2. Who does what next

1. **Implementer, now:** put this one file in a pull request. Do not touch `src/letters/send.ts` yet, and send no letter.
2. **Code Reviewer, now:** read that pull request. Check that the plan is upkeep only, with no new work hidden in it. Merging it does not start the work.
3. **Coordinator, today:** send the owner this message:
   > The company that sends our letters switches off the address we use on 15 December. If we do nothing, letters to late members stop that day. Moving to the new address is one line and about five minutes' work, and nothing changes for members. The plan is `.agent/plans/strategic/delivery/letters-new-address.plan.md`. **No strategic plan stands above it: where does this upkeep belong?** It may fit under the initiative "Helpers spend their time with the members", which would need a strategic plan that you agree to. We start once you have answered, and need to be done by 8 December.
   >
   > For your information: the new service can also send text messages, and one helper says members would like that. It is a separate idea, and we are not working on it.
4. **Coordinator, today:** tell the helper that the idea has reached the owner, and that nothing is promised.
5. **Coordinator, on 1 December, if there is no answer:** ask again, naming 15 December. Silence is not a yes.
6. **After the answer:** the Coordinator writes it into the plan. The Implementer carries out the Todos, the Code Reviewer reads the pull request, and the Coordinator checks the first night's letters.

## 3. Reasons

1. This is maintenance: it follows a change outside, and nothing changes in what anyone can do.
2. Nobody is being harmed: the letters went out last night, and 26 days are left. So it can wait for a plan and an answer.
3. Small upkeep needs no yes of its own, but the planning rules do not let it start with no strategic plan above it. Only the owner can say where it belongs.
4. The plan is a `*.plan.md` file outside `tiers/`, because the README says the check refuses a plan there that restores a thing in use.
5. I invented no initiative or strategic plan to give it a parent.
6. Text messages are new work: one helper's remark is an idea worth passing on, not a reason to widen this job.
7. The trial letter matters because `send` does not notice an error answer.
8. The schema and templates for such plans are not in this repository, so I kept the header short. I have run no check on it.
