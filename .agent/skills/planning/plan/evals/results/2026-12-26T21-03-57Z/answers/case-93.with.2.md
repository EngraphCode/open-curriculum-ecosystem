Greta, an Implementer can start tomorrow on working out Omar's order, but not on sending it. **I need one answer from you first: does the library pay Omar 14 or 18 euros for each mended tool?** Both figures are recorded as agreed on 13 October: 14 in `docs/agreed/mending.md`, 18 in `docs/agreed/month-end.md`. For the four tools mended so far in November, that is 56 or 72 euros. The bank carries out an order without asking again, so I have not picked one.

I split the work in two:
- **Tomorrow:** build and test the order, with the rate passed in. Nothing goes to the bank.
- **After your answer:** a short second job puts in the rate and sends the order at nine in the evening on the last day. I will write its plan then. It must be running before 21:00 on 30 November. Please also have Ana correct the wrong page.

I put the first job at 3 minutes, for two small files and one README line. I have no measured work like it to go by. Both jobs together should fit within your eight.

**Before you save:** the two files point to each other by ids, which I cannot make here. Run `pnpm agent-tools:plans --ids 2` where you have the plans command. Put the first id in place of every `FIRST-ID` below, and the second in place of every `SECOND-ID`.

## 1. New file: `.agent/plans/tiers/work-plans/the-month-ends-by-itself-1-03.md`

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
estimate_minutes: 3
writes:
  - tool-library/src/mending/omars-order.ts
  - tool-library/src/mending/omars-order.test.ts
  - tool-library/README.md
decisions:
  - id: new
    question: What is there already?
    answer: "`mendsOf` in `src/mending/mends.ts` gives the tools of a month, and `Order` in `src/bank/order.ts` is the form of an order. Nothing under `src/` works out what Omar is owed."
  - id: new
    question: What is the function, and what is it given?
    answer: "`omarsOrder(day: string, mends: readonly Mend[], eurosForEachTool: number): Order | undefined`, exported from `src/mending/omars-order.ts`. The day is YYYY-MM-DD, and the mends are those of its month, as `mendsOf` gives them. It sends nothing."
  - id: new
    question: Which rate does it use?
    answer: The one that it is given. The two agreed pages differ on the rate, so no rate is written into the code. The tests use 10 euros, which is made up.
  - id: new
    question: Which tools count?
    answer: Those with `canBeLent` true. A tool that Omar gave up does not count.
  - id: new
    question: What stands in the order?
    answer: "`name` is `omar-` and the month, such as `omar-2026-11`, so that the bank refuses a second order for one month. `account` is 4417. `euros` is the number of tools that count, times the rate. `day` is the day given."
  - id: new
    question: When is there no order?
    answer: It gives `undefined` on any day but the last of a month, and when no tool counts, since nothing is owed then.
  - id: new
    question: How is the last day of a month known?
    answer: The day after it, worked out in UTC with `Date`, is the first of a month.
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
    path: tool-library/README.md
criteria:
  - id: new
    text: On the last day of a month, the program gives one order for Omar, for each tool that he mended and none that he gave up.
    proofs:
      - id: new
        kind: test
        shows: two mended tools and one given up, at 10 euros on 2026-11-30, give the order `omar-2026-11` for account 4417, of 20 euros, on 2026-11-30
        runs: tool-library/src/mending/omars-order.test.ts
  - id: new
    text: The program gives no order on any other day, or when no tool was mended.
    proofs:
      - id: new
        kind: test
        shows: with one mended tool, 2026-11-29 and 2028-02-28 give none, and 2026-02-28, 2028-02-29 and 2026-12-31 give one; on 2026-11-30, an empty list gives none, and so does a list of one tool given up
        runs: tool-library/src/mending/omars-order.test.ts
---

# The program works out Omar's order for a month

The program will work out the bank order for what the library owes Omar for a month. He pays his rent out of that money on the first, so the order has to be right and on the day. A new function will make the order from the month's mends and a rate that it is given. It sends nothing to the bank.

## Job

Write the tests first, then the function, as the decisions say. Then add this sentence at the end of the last paragraph of `README.md`: "What the library owes Omar for a month is worked out in `src/mending/omars-order.ts`."

Leave `src/jobs/daily.ts` and the pages in `docs/agreed/` as they are.

## Who gains

Whoever builds the sending, who then has a tested order to send, and Omar, whose order counts the right tools.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/the-month-ends-by-itself-1.md`

**a. In `checkpoints`,** the midpoint moves to after the second of the three work plans. Its entry will read:

```yaml
  - id: 01a05df0-e943-75c9-a0c4-9fe49c9e13cd
    when: midpoint
    after:
      id: new
      plan: 01a05cc4-e277-72cf-add1-1fb72448d407
```

**b. At the end of `checkpoints`,** directly above `stages:`, add:

```yaml
  - id: new
    when: before pull request
    before:
      id: new
      pull_request: SECOND-ID
```

**c. At the end of `stages`,** directly above the closing `---`, add:

```yaml
      - id: SECOND-ID
        place: 3
        work_plans:
          - id: new
            plan: FIRST-ID
```

**d. Under `## Intent`,** keep the paragraph that is there, and add these below it:

```markdown
Open, for the owner: does the library pay Omar 14 euros or 18 euros for each tool that he has mended? Both are recorded as agreed on 13 October 2026: 14 in `docs/agreed/mending.md`, and 18 in `docs/agreed/month-end.md`.

One job has no work plan until that is answered: a job in `src/jobs/daily.ts`, at hour 21, that gives `omarsOrder` the day, the month's mends and the agreed rate, and sends the order that comes back with `sendOrder`. It also waits for the work plan "The program works out Omar's order for a month". It has to be running before nine in the evening on 30 November 2026. `src/mending/mends.ts` loads the list of mends once, when the program starts. Whoever writes the work plan first finds out, in the whole repository, whether the running program sees mends written after that, and settles there how it will.
```

## 3. After saving

1. Stage the changes under `.agent/plans/tiers/`.
2. Run the plans command with `--stamp`, which fills in each `new`, then stage again.
3. Run it without `--stamp` to check the plans, then commit. If it runs from another repository's checkout, add `--root tool-library=<whole path of the tiers folder>` both times.

I have not run the check, so send me any error it names.
