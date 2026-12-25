Your five-minute job is right, with one addition: the number stands in three places, not one. Besides `limit.ts`, the tests in `src/loans/limit.test.ts` hold the old limit, and `docs/desk/new-members.md` has helpers tell new members "three tools". The member's page takes its number from `MOST_TOOLS`, so it follows by itself.

This fits in the live delivery plan, which already takes on "how much" a member may borrow, under a strategic plan that is agreed. It needs one new work plan and no further yes from you.

## New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 7c3e9b14-52ad-4f86-9d07-e1b8a64f2c93
type: WorkPlan
title: The program lets a member have five tools at home
number: 3
serves: d6345fe3-533f-4934-aa58-69f551431ba1
criteria:
  - id: "#c1"
    text: The program lends a member a fifth tool, and does not lend a sixth.
    proofs:
      - kind: test
        shows: a member with four tools at home may borrow one more, and a member with five may not
  - id: "#c2"
    text: The page that helpers read to a new member gives the limit as five tools.
    proofs:
      - kind: measurement
        shows: a search of docs/desk/ for "tools at home" finds one line, and it says five
edges: []
writes:
  - repository: tool-library
    path: src/loans/limit.ts
  - repository: tool-library
    path: src/loans/limit.test.ts
  - repository: tool-library
    path: docs/desk/new-members.md
estimate_minutes: 2
---

# The program lets a member have five tools at home

The program will let a member have five tools at home at a time, where it now allows three. People who do up a room have to come back for the fourth. The number changes in the program, in its tests and on the page that helpers read to new members, all in one pull request, so that the desk and the program say the same.

## Job

1. In `src/loans/limit.test.ts`, change the two tests as "Proof first" says, and see the first one fail.
2. In `src/loans/limit.ts`, set `MOST_TOOLS` to `5`. Change nothing else there.
3. Run the tests in `src/loans/limit.test.ts` with Vitest, and see both pass.
4. In `docs/desk/new-members.md`, make the line on the limit read: `- You may have five tools at home at a time.`
5. Search `docs/desk/` for "tools at home", and see that the one line found says five.

## Inputs

- The limit is five tools at a time, from the day the program allows it. The meeting of Tuesday 17 November 2026 agreed it, as the owner reported on 19 November 2026.
- `mayBorrow` in `src/loans/limit.ts` compares with `MOST_TOOLS`, and is right as it stands.
- `src/desk/member-page.ts` shows `MOST_TOOLS`, and so needs no change.

## Proof first

In place of the two tests that are there:

- "lends a fifth tool": `mayBorrow(4)` is `true`. It fails until the number is changed.
- "does not lend a sixth": `mayBorrow(5)` is `false`. It passes before the change too, and guards against a limit set too high.

## Who gains

Members who do up a room, who can take all they need in one visit, and helpers, who tell new members the limit that the program keeps.

## When it stops

Nothing would stop it: the meeting has decided, and the work waits for nothing.
```

## Changed file: `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

From `stages:` down to the line before `edges: []`, it will read:

```yaml
stages:
  - - 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
    - d2f440c2-df12-4c6c-9024-849e2fab24fd
    - 7c3e9b14-52ad-4f86-9d07-e1b8a64f2c93
midpoint: d2f440c2-df12-4c6c-9024-849e2fab24fd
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
    risk: plain
    work_plans:
      - 7c3e9b14-52ad-4f86-9d07-e1b8a64f2c93
```

The midpoint moves to the second work plan, because there are now three.

## What else you should know

- **Save only these two now.** The Implementer changes the code, the tests and the desk page tomorrow. The job waits for neither of the other two work plans.
- **Time:** I put down 2 minutes, for an agent making three small edits and running the tests. That is a judgement, as the plans record no measured time for like work. Review and merging come on top.
- **Not checked:** I have only read the files. Neither the tests nor a check of the plans has been run. I also saw no `package.json` in this folder, so tell the Implementer how you run Vitest if it is not obvious.
- **The minutes:** I found none of Tuesday's meeting here, so the plan cites your report of it.
