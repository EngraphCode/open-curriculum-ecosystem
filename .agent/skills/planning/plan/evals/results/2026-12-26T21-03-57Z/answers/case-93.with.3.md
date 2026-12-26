The program cannot send Omar's order yet, because the two pages in `docs/agreed/` give different sums. Both cite the members' meeting of 13 October 2026.

- **`docs/agreed/mending.md`:** 14 euros for each tool mended.
- **`docs/agreed/month-end.md`:** 18 euros for each tool mended.

**Which sum did the meeting agree, 14 or 18 euros?** If it did not settle on one, the meeting has to. For the four tools mended in November so far, that is 56 or 72 euros. The bank carries out an order without asking again, so I have not picked one.

So I split the work into two jobs:

1. **Working out the order** can start tomorrow. It is given the sum per tool, so it doesn't need your answer. It sends nothing.
2. **Setting the sum and sending the order at nine** waits for your answer, and has no plan file yet. It must be in place before nine in the evening on Monday 30 November, so please answer by Friday 27 November. If it isn't ready, a helper must write that bank form by hand, because Omar pays his rent on the first.

## New file: `.agent/plans/tiers/work-plans/the-month-ends-by-itself-1-03.md`

```markdown
---
id: WORK-PLAN-ID
type: WorkPlan
title: The program works out Omar's order for a month
version:
state: open
kind: new work
serves:
  id: new
  plan: 01a05b16-7d27-7f33-b1ce-0c1a75025436
estimate_minutes: 2
writes:
  - tool-library/src/mending/omars-order.ts
  - tool-library/src/mending/omars-order.test.ts
decisions:
  - id: new
    question: What is there already, and what is missing?
    answer: "`mendsOf` in `src/mending/mends.ts` gives the mends of a month, and `Order` in `src/bank/order.ts` is the form of an order. Nothing under `src/` works out what Omar is owed."
  - id: new
    question: What is the function, and what is it given?
    answer: "`omarsOrder(day: string, mends: readonly Mend[], eurosPerTool: number): Order | undefined`, exported from `src/mending/omars-order.ts`. The day is YYYY-MM-DD, and the mends are those of its month, as `mendsOf` gives them. It reads no list and sends nothing."
  - id: new
    question: Where does the sum for each tool come from?
    answer: Whoever calls the function gives it. No sum stands in the code, and the tests use 10 euros, which is made up.
  - id: new
    question: Which mends count?
    answer: Each entry whose `canBeLent` is true counts as one. A tool that Omar gave up does not count.
  - id: new
    question: When is there no order?
    answer: The function gives `undefined` on any day but the last of its month, and when no mend counts.
  - id: new
    question: What stands in the order?
    answer: "`name` is `omar-` and the month, such as `omar-2026-11`, so that the bank refuses a second order for one month. `account` is 4417, `euros` is the number of mends that count times `eurosPerTool`, and `day` is the day given."
find_first:
  - id: new
    path: tool-library/docs/agreed/mending.md
  - id: new
    path: tool-library/docs/agreed/month-end.md
  - id: new
    path: tool-library/src/mending/mends.ts
  - id: new
    path: tool-library/src/bank/order.ts
update_after:
  - id: new
    path: tool-library/src/mending/omars-order.ts
criteria:
  - id: new
    text: On the last day of a month, the program has one order for Omar, for the tools that he mended in that month.
    proofs:
      - id: new
        kind: test
        shows: on 2026-11-30, two mended tools and one given up, at 10 euros, give the order `omar-2026-11` for account 4417, of 20 euros, on 2026-11-30
        runs: tool-library/src/mending/omars-order.test.ts
  - id: new
    text: There is no order on any other day, or for a month in which Omar mended nothing.
    proofs:
      - id: new
        kind: test
        shows: with one mended tool, 2026-11-29 and 2028-02-28 give no order, and 2028-02-29 and 2026-12-31 give one; on 2026-11-30, only a tool given up gives none, and so does an empty list
        runs: tool-library/src/mending/omars-order.test.ts
---

# The program works out Omar's order for a month

The program will work out the bank order for the tools that Omar mended in a month. A helper now does this by hand from the list of mends, and Omar pays his rent out of the money. A new function will take the day, the mends of the month and the sum for each tool, and give back the order, or nothing when none is due.

## Job

Write the tests first, then the function. Its comment says when it gives an order, and when it gives none.

Send no order, and leave `src/jobs/daily.ts` as it is. The delivery plan says what the sending waits for.

## Who gains

Omar, whose month is counted the same way each time, and the helpers, who no longer work it out.
```

## Changed file: `.agent/plans/tiers/delivery-plans/the-month-ends-by-itself-1.md`

Lines 36 to 40, the midpoint, will stand as follows. With three work plans, it moves to after the second:

```yaml
  - id: 01a05df0-e943-75c9-a0c4-9fe49c9e13cd
    when: midpoint
    after:
      id: new
      plan: 01a05cc4-e277-72cf-add1-1fb72448d407
```

After line 50, before `stages:`, add:

```yaml
  - id: new
    when: before pull request
    before:
      id: new
      pull_request: PULL-REQUEST-ID
```

After line 64, before the closing `---`, add:

```yaml
      - id: PULL-REQUEST-ID
        place: 3
        work_plans:
          - id: new
            plan: WORK-PLAN-ID
```

After line 73, the paragraph under `## Intent`, add a blank line and then:

```markdown
Open, for the owner: does the library pay Omar 14 or 18 euros for each tool that he has mended? `docs/agreed/mending.md` says 14 and `docs/agreed/month-end.md` says 18, and both cite the members' meeting of 13 October 2026.

One job has no file yet. It waits for that answer, and for the work plan "The program works out Omar's order for a month". It sets the sum, corrects the page that is wrong, and adds a job at hour 21 to `src/jobs/daily.ts` that sends the order. It also makes sure that the order counts mends written into the list since the program started, because `src/mending/mends.ts` imports the list. The first order is due at nine in the evening on 30 November 2026.
```

## After saving

I can't make ids or run the check from here. Where you keep the plans command:

1. Run `pnpm agent-tools:plans --ids 2`. Put the first id in place of `WORK-PLAN-ID` (once in each file), and the second in place of `PULL-REQUEST-ID` (twice in the delivery plan).
2. Run `pnpm agent-tools:plans --stamp --root tool-library=<workspace>/.agent/plans/tiers`. It fills in each `id: new` and the versions.
3. Stage the changes under `tiers/`, then run the same command without `--stamp`. Send me any error it names. Commit once there are none.

The Implementer can then start on `the-month-ends-by-itself-1-03`. It needs no new yes from you, because the strategic plan is already agreed, and it waits for neither of the other two work plans.

## Also worth knowing

- **The estimate:** I put two minutes on the first job, at an agent's pace. I found no record of similar work to check that against.
- **Same tool twice:** if Omar mends one tool twice in a month, I count it twice. Tell me if the meeting meant otherwise.
- **After nine on the last day:** a tool given back then would miss that month's order, and the next month's too. The agreed pages don't cover this. If it can happen, tell me how it should be paid.
- **Your register of requests:** I found none in this copy, so the plan names no request. If you keep one, send me the id for this.
