Greta, an Implementer can start tomorrow, but only on the first of two jobs. The second needs your answer to one question.

**What does the library pay Omar for each mended tool, 14 euros or 18?** `docs/agreed/mending.md` says 14 and `docs/agreed/month-end.md` says 18. Both pages give the meeting of 13 October as their source, and nothing else I read settles it. For the four tools mended so far in November, that is 56 or 72 euros. The bank carries out an order without asking again, and Omar pays his rent from it, so I have not picked one. Please also have Ana correct the page that is wrong.

- **Job 1, about 6 minutes, can start tomorrow:** the program works out the order, with the rate handed to it. It sends nothing. It waits for neither of the two open work plans.
- **Job 2, about 5 minutes, waits for you:** it sets the rate and sends the order at nine in the evening on the last day. Once you answer, I will write its plan. It must be finished before nine in the evening on 30 November, or no order goes out by itself.

These minutes are my estimates, as no finished job here gives a pace to go by.

I made one choice that the pages leave open: in a month with no mended tools, no order is made.

## Before you save

I cannot make ids here. Run `pnpm agent-tools:plans --ids 2`. Put the first id wherever `FIRST-ID` stands below, and the second wherever `SECOND-ID` stands.

## New file: `.agent/plans/tiers/work-plans/the-month-ends-by-itself-1-03.md`

```markdown
---
id: FIRST-ID
type: WorkPlan
title: The program works out Omar's order for a month
version: new
state: open
kind: new work
serves:
  id: new
  plan: 01a05b16-7d27-7f33-b1ce-0c1a75025436
estimate_minutes: 6
writes:
  - tool-library/src/mending/month-end.ts
  - tool-library/src/mending/month-end.test.ts
decisions:
  - id: new
    question: What is there already?
    answer: The files `src/mending/mends.ts` and `src/bank/order.ts` have the types `Mend` and `Order`, which are used as they are. Nothing under `src/` works out a sum owed.
  - id: new
    question: What is built?
    answer: One exported function, `omarsOrder(day, mends, eurosEach)`, which returns an `Order` or `undefined`. The day is YYYY-MM-DD, and `mends` are those of its month. It reads no list and sends nothing.
  - id: new
    question: Which tools count?
    answer: Those whose `canBeLent` is true. The sum is their number times `eurosEach`.
  - id: new
    question: What does the order hold?
    answer: The name `omar-mends-YYYY-MM` with the month of the day, the account 4417, the sum in `euros`, and the day as it was given. The bank refuses a second order of one name, so a month cannot be paid twice.
  - id: new
    question: When is there no order?
    answer: It returns `undefined` on any day but the last of its month, and where no tool counts.
  - id: new
    question: What does the library pay for each tool?
    answer: This job does not need it. The caller gives `eurosEach`, and the file holds no rate and no default. The tests use 10, a made-up figure.
find_first:
  - id: new
    path: tool-library/docs/agreed/month-end.md
  - id: new
    path: tool-library/docs/agreed/mending.md
  - id: new
    path: tool-library/src/mending/mends.ts
  - id: new
    path: tool-library/src/bank/order.ts
update_after:
  - id: new
    path: tool-library/src/mending/month-end.ts
criteria:
  - id: new
    text: On the last day of a month, the program has one right order for the tools that Omar mended in it.
    proofs:
      - id: new
        kind: test
        shows: for 2026-11-30, two tools that can be lent and one given up, at 10 euros each, give the name omar-mends-2026-11, account 4417, 20 euros and the day 2026-11-30
        runs: tool-library/src/mending/month-end.test.ts
  - id: new
    text: There is no order on any other day, or where nothing is owed.
    proofs:
      - id: new
        kind: test
        shows: with a mended tool, 2026-11-29 and 2028-02-28 give undefined, and 2027-02-28 and 2028-02-29 give an order; 2026-11-30 with only a tool given up gives undefined
        runs: tool-library/src/mending/month-end.test.ts
---

# The program works out Omar's order for a month

The program will work out the order that pays Omar for the tools he mended in a month. A helper now does this by hand, and Omar pays his rent out of the money. One function will take the day, the month's mends and the rate, and give back the order for the bank. It sends nothing.

## Job

Write the two tests first, then the function. Leave `src/jobs/daily.ts` as it is.

## Who gains

Helpers, who no longer work out the sum, and Omar, whose sum counts each tool that can be lent again.
```

## Changed file: `.agent/plans/tiers/delivery-plans/the-month-ends-by-itself-1.md`

The line numbers are those of the file as it stands now.

**Lines 36 to 40** (the midpoint moves, as there are now three work plans) become:

```yaml
  - id: 01a05df0-e943-75c9-a0c4-9fe49c9e13cd
    when: midpoint
    after:
      id: new
      plan: 01a05cc4-e277-72cf-add1-1fb72448d407
```

**After line 50,** before `stages:`, add:

```yaml
  - id: new
    when: before pull request
    before:
      id: new
      pull_request: SECOND-ID
```

**After line 64,** before the closing `---`, add:

```yaml
      - id: SECOND-ID
        place: 3
        work_plans:
          - id: new
            plan: FIRST-ID
```

**After line 73,** under Intent, add:

```markdown

Open, for the owner: does the library pay Omar 14 euros for each mended tool, as `docs/agreed/mending.md` says, or 18, as `docs/agreed/month-end.md` says? Both pages give the members' meeting of 13 October 2026.

One job has no work plan until that is answered: to set the rate, and to have `src/jobs/daily.ts` send Omar's order at nine in the evening on the last day of each month. It also needs the function of `the-month-ends-by-itself-1-03`. The first order is due on 30 November 2026.
```

## After you save

1. Run `pnpm agent-tools:plans --stamp`, which fills in each `new`.
2. Stage the changes under `.agent/plans/tiers/`, then run `pnpm agent-tools:plans`. I have not been able to run this check, so send me any error it names.
3. Commit when it names none.

The plan needs no separate yes from you, because the strategic plan above it is already agreed.
