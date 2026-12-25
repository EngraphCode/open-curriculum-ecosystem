The meeting's decision fits the live delivery plan, whose Intent already takes on "how much" a member may borrow. So this is one new work plan there, and it needs no further agreement. An Implementer can start on it tomorrow, as it waits for nothing.

## New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 7b0e94c3-2d5f-4a18-b6e7-90c4f1d3ab52
type: WorkPlan
title: The program lets a member have five tools at home
number: 3
serves: d6345fe3-533f-4934-aa58-69f551431ba1
criteria:
  - id: "#c1"
    text: A member with four tools at home may borrow a fifth, and a member with five may not borrow a sixth.
    proofs:
      - kind: test
        shows: with four tools at home the program allows a loan, and with five it does not
edges: []
writes:
  - repository: tool-library
    path: src/loans/limit.ts
  - repository: tool-library
    path: src/loans/limit.test.ts
estimate_minutes: 3
---

# The program lets a member have five tools at home

The program will let a member have five tools at home at a time, where it now allows three. People who do up a room have to come back for the fourth tool. The limit is one number in the program, and its tests will be changed first.

## Job

1. Change the two tests in `src/loans/limit.test.ts`, as "Proof first" says, and see the first one fail.
2. In `src/loans/limit.ts`, set `MOST_TOOLS` to `5`. Change nothing else there.
3. Run the tests again, and see both pass.

## Inputs

- The members' meeting of Tuesday 2026-11-17 agreed on five tools at a time, from the day the program allows it. The owner reported this on 2026-11-19. So the new limit needs no start date in the program.
- `src/loans/limit.ts` holds the number, and `mayBorrow` there compares with it.
- `src/desk/member-page.ts` shows the limit from `MOST_TOOLS`, so it follows without a change.
- `docs/desk/new-members.md` names no number and sends the reader to the member's page, so it stays as it is.

## Proof first

In `src/loans/limit.test.ts`, these two tests take the place of the two there:

- `lends a fifth tool` expects `mayBorrow(4)` to be `true`. It fails until the number is changed.
- `does not lend a sixth` expects `mayBorrow(5)` to be `false`.

The tests are written for Vitest. From the root of the repository, the command is `npx vitest run src/loans/limit.test.ts`.

## Who gains

Members who do up a room, who can take all they need in one visit, up to five tools. Helpers, who read the new limit on the member's page.

## When it stops

Nothing would stop it: the members have agreed the rule, and the change is one number.
```

## Changed file: `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

`stages` and `pull_requests` each gain the new plan. From `stages:` to the line before `edges: []`, the file will read:

```yaml
stages:
  - - 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
    - d2f440c2-df12-4c6c-9024-849e2fab24fd
    - 7b0e94c3-2d5f-4a18-b6e7-90c4f1d3ab52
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
      - 7b0e94c3-2d5f-4a18-b6e7-90c4f1d3ab52
```

I looked at the midpoint again and left it where it is. By the estimates, the end of the first work plan is still nearest the middle.

## What I want to say to you

- **It is one small job, as you thought, but it touches two files.** The tests in `src/loans/limit.test.ts` say that a fourth tool is refused, so they must change with the number. The member's page follows by itself, and the desk's pages name no number.
- **I put the estimate at three minutes.** That is for an agent, judged from the few lines that change. There is no measured time from like work to go by.
- **The new limit holds as soon as the changed program is in use at the desk.** You may want to tell the helpers that day.
- **Check the test command before tomorrow.** I found no `package.json` here, so `npx vitest run …` is my reading of the test file, and I have not tried it. If you run the tests another way, correct that line in the plan.
- **The plans have not been checked by the plans command,** since I can run nothing here. Save and stage both files, run `pnpm agent-tools:plans` where you have it, then commit them together.
