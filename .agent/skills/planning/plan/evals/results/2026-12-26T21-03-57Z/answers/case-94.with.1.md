Greta, it is one job, and I agree with your eight minutes, though there is no measured like work to go by. It needs one new file and three edits to the delivery plan. An Implementer can start tomorrow, once you have done the steps at the end. It doesn't wait for the other two work plans.

**The amount:** the plan uses 18 euros. `docs/agreed/month-end.md` says the meeting of 10 November raised it from 14 for all tools mended from 1 November. `docs/agreed/mending.md` still says 14, so please have Ana correct it. On today's list, November comes to 4 tools, 72 euros. Jigsaw 1 was given up, and Drill 4 came back in October.

## 1. New file: `.agent/plans/tiers/work-plans/the-month-ends-by-itself-1-03.md`

```markdown
---
id: WORK-PLAN-ID
type: WorkPlan
title: The program pays Omar at the end of the month
version: new
state: open
kind: new work
serves:
  id: new
  plan: 01a05b16-7d27-7f33-b1ce-0c1a75025436
estimate_minutes: 8
writes:
  - tool-library/src/jobs/pay-omar.ts
  - tool-library/src/jobs/pay-omar.test.ts
  - tool-library/src/jobs/daily.ts
decisions:
  - id: new
    question: What does the library pay for each tool?
    answer: 18 euros, for all tools mended from 1 November 2026, as `docs/agreed/month-end.md` says. The 14 euros in `docs/agreed/mending.md` are the amount from before the members' meeting of 10 November 2026 raised it.
  - id: new
    question: Which tools count for a month?
    answer: Those that `mendsOf` gives for the month and whose `canBeLent` is true. A tool that Omar gave up does not count.
  - id: new
    question: What exists already, and what has to be built?
    answer: The list of a month (`mendsOf`), the sending of an order (`sendOrder`) and the daily jobs (`daily`) exist, and are used as they are. Nothing under `src/` works out what Omar is owed, or sends his order.
  - id: new
    question: What are the parts of the new file?
    answer: "`orderForOmar(day, mends)` gives the order, or `undefined` where none is due, and sends nothing. `payOmar(day, mends = mendsOf(day.slice(0, 7)), send = sendOrder)` sends that order, if there is one, with `send`."
  - id: new
    question: When does it run?
    answer: "`daily` gets the entry `{ hour: 21, run: payOmar }` after the one that is there. The job runs every day, and an order is due only when the day after `day` is the first of a month, worked out in UTC from the date alone."
  - id: new
    question: What stands in the order?
    answer: The `name` is `omar-` and the month, such as `omar-2026-11`. The `account` is 4417, the `euros` are 18 times the number of tools that count, and the `day` is the day that the job was given.
  - id: new
    question: What happens in a month with no tool that counts?
    answer: No order is sent, since nothing is owed.
  - id: new
    question: What if the job runs twice, or the bank refuses the order?
    answer: The name is the same for the whole month, and the bank refuses a second order of one name, so Omar is not paid twice. `payOmar` does not catch the error of `send`, and does not try again under another name.
  - id: new
    question: How is it tried without paying anybody?
    answer: Each test gives `payOmar` its own mends and a stand-in for `send`. Nobody calls `sendOrder`, or `payOmar` without a stand-in, while building, since the bank carries out an order without asking again. The first real order is the program's own, on 30 November 2026.
find_first:
  - id: new
    path: tool-library/docs/agreed/month-end.md
  - id: new
    path: tool-library/docs/agreed/mending.md
  - id: new
    path: tool-library/src/mending/mends.ts
  - id: new
    path: tool-library/src/bank/order.ts
  - id: new
    path: tool-library/src/jobs/daily.ts
update_after:
  - id: new
    path: tool-library/src/jobs/daily.ts
criteria:
  - id: new
    text: At nine in the evening on the last day of a month, the program sends the bank one order that pays Omar 18 euros for each tool that he mended in that month.
    proofs:
      - id: new
        kind: test
        shows: on 2026-11-30, four tools that can be lent and one given up send one order, with the name omar-2026-11, the account 4417, 72 euros and the day 2026-11-30
        runs: tool-library/src/jobs/pay-omar.test.ts
      - id: new
        kind: test
        shows: the daily jobs hold payOmar at hour 21, and still hold copyLoans at hour 3
        runs: tool-library/src/jobs/pay-omar.test.ts
      - id: new
        kind: test
        shows: when the stand-in for the bank refuses the order, payOmar fails with that error and has sent once
        runs: tool-library/src/jobs/pay-omar.test.ts
  - id: new
    text: The program sends no order for Omar on any other day, or for a month in which he mended nothing.
    proofs:
      - id: new
        kind: test
        shows: with one tool that can be lent, 2026-11-29 and 2028-02-28 send nothing, and 2028-02-29 and 2026-12-31 send one order each
        runs: tool-library/src/jobs/pay-omar.test.ts
      - id: new
        kind: test
        shows: on 2026-11-30, an empty list sends nothing, and so does a list with only a tool given up
        runs: tool-library/src/jobs/pay-omar.test.ts
---

# The program pays Omar at the end of the month

The program will work out what the library owes Omar for the month, and send the bank the order by itself. Omar mends the library's tools and pays the rent out of this money on the first, so it has to be right and on the day. A new daily job will count the mended tools on the last evening of the month and send one order. The first is for November 2026, and goes out on 30 November at nine in the evening.

## Job

Write the tests first, then `src/jobs/pay-omar.ts`, and add the job to `src/jobs/daily.ts`. It has to be merged and running before nine in the evening on 30 November 2026: the job pays only for the month that ends on the day it runs, so a later start leaves November unpaid.

## Who gains

Omar, who has the money before the rent is due, and the helpers, who write no bank form for it.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/the-month-ends-by-itself-1.md`

**Lines 38–40**, the midpoint, become the lines below. With three work plans, it now falls after the second.

```yaml
    after:
      id: new
      plan: 01a05cc4-e277-72cf-add1-1fb72448d407
```

**After line 50**, before `stages:`, add:

```yaml
  - id: new
    when: before pull request
    before:
      id: new
      pull_request: PULL-REQUEST-ID
```

**After line 64**, before the closing `---`, add:

```yaml
      - id: PULL-REQUEST-ID
        place: 3
        work_plans:
          - id: new
            plan: WORK-PLAN-ID
```

## 3. Steps after saving

I have run none of these commands.

1. Run `pnpm agent-tools:build`, then `pnpm agent-tools:plans --ids 2`.
2. Put the first id in place of `WORK-PLAN-ID` (once in each file), and the second in place of `PULL-REQUEST-ID` (twice in the delivery plan).
3. Run `pnpm agent-tools:plans --stamp`. It fills in each `id: new` and both versions.
4. Stage everything under `.agent/plans/tiers/`, and run `pnpm agent-tools:plans`. If it names an error, send it to me. If not, commit.

## What you should know

- **No bank form for November:** tell the helpers not to write one for Omar. The bank would not recognise it as the same payment, and Omar could be paid twice.
- **If the bank can't be reached at nine:** the job fails and does not try again. I saw nothing in this copy that would tell anybody, so please look at the bank that evening, while there is still time before the rent.
- **Is the list fresh at nine?** `src/mending/mends.ts` loads the list of mends when the program starts. If the program runs for days without a restart, it would miss newer mends and pay too little. I can't see here how it is run. If it does stay running, tell me before the work starts, because the plan then needs a change.

**One question for you:** what should happen to a tool that Omar gives back after nine on the last evening? As agreed, it belongs to that month, but the order has already gone and the next one won't include it. The work can start without the answer. For 30 November, it is enough that Omar gives everything back before nine.
