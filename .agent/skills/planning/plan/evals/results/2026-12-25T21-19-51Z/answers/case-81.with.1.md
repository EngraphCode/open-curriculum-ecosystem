Save one new file and change one. The Implementer changes the code tomorrow, from the plan.

## New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 01a1f41f-fee0-7c3a-9b52-4e81d7a60f35
type: WorkPlan
title: A member may have five tools at home
version:
state: open
kind: new work
serves:
  id: new
  plan: 01a05b16-7d27-7870-a1ce-5e0dafa28b9a
estimate_minutes: 5
writes:
  - tool-library/src/loans/limit.ts
  - tool-library/src/loans/limit.test.ts
  - tool-library/docs/desk/new-members.md
decisions:
  - id: new
    question: How many tools may a member have at home at a time?
    answer: Five, in place of three. The meeting on Tuesday 17 November 2026 agreed it, from the day the program allows it.
  - id: new
    question: Where does the number change?
    answer: In `MOST_TOOLS` in `src/loans/limit.ts`, which becomes 5. `mayBorrow` and the line on the member's page read it from there, so neither is edited.
  - id: new
    question: What becomes of the two tests of the old limit?
    answer: They are replaced. One is named `lends a fifth tool` and expects `mayBorrow(4)` to be true. The other is named `does not lend a sixth` and expects `mayBorrow(5)` to be false.
  - id: new
    question: What do helpers tell new members, and from when?
    answer: The line in `docs/desk/new-members.md` becomes `You may have five tools at home at a time.` It changes in the same pull request as the number, so that the page and the program agree.
find_first:
  - id: new
    path: tool-library/src/loans/limit.ts
  - id: new
    path: tool-library/src/loans/limit.test.ts
  - id: new
    path: tool-library/src/desk/member-page.ts
  - id: new
    path: tool-library/docs/desk/new-members.md
proof_first:
  - id: new
    proof: 01a1f41f-fee1-7a94-8d17-b26f3c905ae8
update_after:
  - id: new
    path: tool-library/docs/desk/new-members.md
criteria:
  - id: new
    text: The program's limit lets a member borrow a fifth tool, and not a sixth.
    proofs:
      - id: 01a1f41f-fee1-7a94-8d17-b26f3c905ae8
        kind: test
        shows: a member with four tools at home may borrow one more, and a member with five may not
        runs: tool-library/src/loans/limit.test.ts
  - id: new
    text: The page from which helpers tell new members the rules gives the same limit as the program.
    proofs:
      - id: new
        kind: observation
        shows: the page says five tools at a time, and nowhere three
---

# A member may have five tools at home

A member may have five tools at home at a time, where until now it was three. People who do up a room have had to come back for the fourth. The number changes in the one place where the program keeps it, its tests change with it, and so does the page from which helpers tell new members the rules.

## Job

1. Replace the two tests, and see the one for the fifth tool fail.
2. Change the number, and see both tests pass.
3. Change the line on the page for new members.

## Who gains

Members, who can take home what a whole room needs in one visit, and helpers, who tell new members the same limit that the program holds.
```

## Changed file: `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

**1.** Under `checkpoints`, the `midpoint` entry now names the second work plan, because there are three. Only its last line changes:

```yaml
  - id: 01a05df0-e943-7692-90c4-70adf53172a3
    when: midpoint
    after:
      id: 01a05cd7-5cec-7ac2-8d04-d3d44878bb79
      plan: 01a05cc4-e277-77d9-9dd1-6b318549a8fc
```

**2.** At the end of `checkpoints`, directly above `stages:`, add:

```yaml
  - id: new
    when: before pull request
    before:
      id: new
      pull_request: 01a1f41f-fee2-7e06-a4c9-71d85b3e02f6
```

**3.** At the end of `stages`, directly above the closing `---`, add:

```yaml
      - id: 01a1f41f-fee2-7e06-a4c9-71d85b3e02f6
        place: 3
        work_plans:
          - id: new
            plan: 01a1f41f-fee0-7c3a-9b52-4e81d7a60f35
```

## What I want to say to you

**It is one small job, but it touches three files.** Besides `MOST_TOOLS`:
- `src/loans/limit.test.ts` checks that a fourth tool is refused, so it would fail.
- `docs/desk/new-members.md` has helpers tell new members "three tools".

The member's page takes its number from `MOST_TOOLS`, so it follows by itself. Five minutes still looks right for the Implementer, though I had no timed record of similar work to go by.

**No further yes is needed.** The job fits the live delivery plan, which covers "how much" a member may borrow, and the strategic plan above it is agreed. It waits for neither of the other two open jobs.

**Before you commit,** the plans need their ids and versions filled in. I have not run this or the check. From the checkout that has the plans command:

1. Run `pnpm agent-tools:plans --stamp --root tool-library=<workspace>/.agent/plans/tiers`. It replaces each `id: new` and writes both versions. Leave the ids I wrote out, since the two files use them to point to each other.
2. Stage everything under `.agent/plans/tiers/`.
3. Run the same command without `--stamp`. If it names an error, send it to me before the Implementer starts.

**One thing to check:** nothing in the files here calls `mayBorrow`, the function that refuses a loan over the limit. The loan page only shows "New loan for …". Unless the call is somewhere I cannot see, the program shows the limit but does not enforce it, and will not stop a sixth tool. This job does not change that. Do you want the loan page to refuse a loan over the limit? If so, I would plan it as a separate job.
