It is one job of about five minutes, but it takes three files. The tests hold the old number, and so does the page that helpers read to new members. I have put all three in one work plan under the live delivery plan, whose Intent already takes on how much a member may borrow. The strategic plan above it was agreed in September, so this needs no further yes.

## New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 7c3e9b52-4a1d-4f68-9e07-b25d81f3c6a4
type: WorkPlan
title: The program lets a member have five tools at home at a time
number: 3
serves: d6345fe3-533f-4934-aa58-69f551431ba1
criteria:
  - id: "#c1"
    text: The program lends a member a fifth tool, and does not lend a sixth.
    proofs:
      - kind: test
        shows: a member with four tools at home may borrow one more, and a member with five may not
  - id: "#c2"
    text: The page that helpers read to a new member gives the same number as the program.
    proofs:
      - kind: reading
        shows: docs/desk/new-members.md says five tools at home at a time, and no page under docs/desk/ still says three
        reader: Code Reviewer
edges: []
writes:
  - repository: tool-library
    path: src/loans/limit.ts
  - repository: tool-library
    path: src/loans/limit.test.ts
  - repository: tool-library
    path: docs/desk/new-members.md
estimate_minutes: 5
---

# The program lets a member have five tools at home at a time

The program will let a member have five tools at home at a time, where it now allows three. People who do up a room have to come back for the fourth. One number in the program changes, with its tests, and the page that helpers read to new members changes with it.

## Job

1. In `src/loans/limit.test.ts`, change the two tests as "Proof first" says, and see the first one fail.
2. In `src/loans/limit.ts`, set `MOST_TOOLS` to 5, and see both tests pass.
3. In `docs/desk/new-members.md`, change "three tools" to "five tools" in the line "You may have three tools at home at a time."
4. Search `src/` and `docs/` for any other place that states the old limit. None was found on 2026-11-19. If there is one now, tell the Coordinator before you change it, since it is not in `writes`.

Put all three files in one pull request, `#C` of the delivery plan.

## Inputs

- The rule: a member may have five tools at home at a time, from the day the program allows it. It was agreed at the meeting on Tuesday 2026-11-17, as the owner reported on 2026-11-19.
- `src/loans/limit.ts` holds the number in `MOST_TOOLS`. `mayBorrow` compares with it and needs no change.
- `src/desk/member-page.ts` takes its number from `MOST_TOOLS`, so it will say "of 5 tools at home" without a change.
- `docs/desk/new-members.md` states the number in words.

## Proof first

In `src/loans/limit.test.ts`, the two tests become:

- "lends a fifth tool": `mayBorrow(4)` is `true`. This fails until the number is changed.
- "does not lend a sixth": `mayBorrow(5)` is `false`. This passes before the change too, and guards against a number set too high.

## Who gains

Members who do up a room, who can take home five tools without coming back for the fourth. Helpers, who tell new members the same number that the program applies.

## When it stops

Nothing would stop it: the meeting has decided the rule, and no other work has to come first.

## Settled here

The page for helpers changes in the same pull request as the program, because the new rule holds from the day the program allows it. Changed apart, one of them would give the wrong number for a while.
```

## Changed file: `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

`stages` and `pull_requests` each gain an entry. From `stages:` to `edges: []`, the lines will stand:

```yaml
stages:
  - - 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
    - d2f440c2-df12-4c6c-9024-849e2fab24fd
    - 7c3e9b52-4a1d-4f68-9e07-b25d81f3c6a4
midpoint: 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - d2f440c2-df12-4c6c-9024-849e2fab24fd
  - id: "#C"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 7c3e9b52-4a1d-4f68-9e07-b25d81f3c6a4
edges: []
```

I looked at the midpoint again and left it. By the estimates of 8, 9 and 5 minutes, the end of the first work plan is still nearest the middle.

## Before the Implementer starts

- **Check and commit:** I could not run the plans check. Save and stage both files, run `pnpm agent-tools:plans` where you have that command, and commit them together if it finds no error.
- **Release day:** if the program at the desk is updated later than the merge, helpers should go on saying three until that update. I found nothing here that says how it is released.

The job waits for neither of the other two work plans, so an Implementer can take it tomorrow.
