Greta, it is one job, and your eight minutes fits the ten-minute limit. No similar job here is finished yet, so I have nothing to measure that against. The plan needs no new yes from the meeting: the live delivery plan already names this work, and its strategic plan is agreed.

I have not run or checked anything. Save the two changes below, then follow the steps after them.

## 1. New file: `.agent/plans/tiers/work-plans/the-month-ends-by-itself-1-03.md`

```markdown
---
id: WORK-PLAN-ID
type: WorkPlan
title: The program pays Omar for the month's mends
version: new
state: open
kind: new work
serves:
  id: new
  plan: 01a05b16-7d27-7f33-b1ce-0c1a75025436
estimate_minutes: 8
writes:
  - tool-library/src/mending/pay-omar.ts
  - tool-library/src/mending/pay-omar.test.ts
  - tool-library/src/jobs/daily.ts
  - tool-library/README.md
decisions:
  - id: new
    question: What is Omar paid for each tool?
    answer: 18 euros, for all tools mended from 1 November 2026. The members' meeting of 10 November 2026 raised it from 14, as `docs/agreed/month-end.md` says. The 14 euros in `docs/agreed/mending.md` is the old amount.
  - id: new
    question: Which tools count?
    answer: Those that `mendsOf` gives for the month and whose `canBeLent` is true. A tool that he gave up does not count.
  - id: new
    question: What is there already, and what is missing?
    answer: A search of `src/` found the month's mends in `mendsOf`, the sending in `sendOrder`, and the daily jobs in `daily`. All three are used as they are. Nothing yet works out the sum or sends the order.
  - id: new
    question: What is the shape of the new code?
    answer: The file `src/mending/pay-omar.ts` exports `payOmar(day, mendsIn = mendsOf, send = sendOrder)`, which returns `Promise<void>`. The tests hand in their own `mendsIn` and `send`, so that no test sends the bank an order.
  - id: new
    question: When does it run?
    answer: The list `daily` gains the entry `{ hour: 21, run: payOmar }`. It runs every day, and `payOmar` does nothing unless the day after `day` is in another month. Dates are reckoned in UTC from the text of `day`, so that the clock of the machine does not matter.
  - id: new
    question: What is in the order?
    answer: The `name` is `omar-` and the month, such as `omar-2026-11`. The `account` is 4417, `euros` is 18 times the number of tools that count, and `day` is the day that the job was given.
  - id: new
    question: What happens in a month in which no tool counts?
    answer: No order is sent, since nothing is owed.
  - id: new
    question: What happens if the job runs twice, or the sending fails?
    answer: The bank refuses a second order of the same name, so a second run cannot pay him twice. An error from `send` is passed on and not caught, and `payOmar` does not try again by itself.
  - id: new
    question: What does the README gain?
    answer: After its first paragraph, a paragraph with these words. "On the last day of each month, at nine in the evening, the program sends the bank the order for Omar's mends. No helper writes a bank form for it."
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
    path: tool-library/README.md
criteria:
  - id: new
    text: On the last day of a month, and on no other day, one order goes to the bank for what the library owes Omar for that month.
    proofs:
      - id: new
        kind: test
        shows: with two tools that can be lent and one given up in November, 2026-11-30 sends one order, named `omar-2026-11`, to account 4417, of 36 euros, for 2026-11-30, and 2026-11-29 sends none
        runs: tool-library/src/mending/pay-omar.test.ts
      - id: new
        kind: test
        shows: with one tool that can be lent, 2028-02-29 sends an order and 2028-02-28 sends none
        runs: tool-library/src/mending/pay-omar.test.ts
  - id: new
    text: A month in which no tool counts sends the bank nothing.
    proofs:
      - id: new
        kind: test
        shows: with only a tool that was given up in November, 2026-11-30 sends no order
        runs: tool-library/src/mending/pay-omar.test.ts
  - id: new
    text: The program starts the job by itself at nine in the evening.
    proofs:
      - id: new
        kind: test
        shows: the list `daily` holds exactly one job that runs `payOmar`, and its hour is 21
        runs: tool-library/src/mending/pay-omar.test.ts
---

# The program pays Omar for the month's mends

On the last day of each month, at nine in the evening, the program will work out what the library owes Omar for that month's mends and send the bank the order by itself. Omar pays his rent out of it on the first, and bank forms written by hand were late twice this year. A new daily job will count the tools that can be lent again and send one order. The first is due on 30 November 2026, for November's mends.

## Job

Write the tests first, then `payOmar`. Add it to the daily jobs, and then add the paragraph to the README. Send no order to the real bank while building or testing: the bank carries out each order, and nobody is asked again.

The change has to be merged and running before nine in the evening on 30 November 2026.

## Who gains

Omar, who has his money in time for the rent, and the helpers, who write no bank form for him.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/the-month-ends-by-itself-1.md`

**Lines 36 to 40**, the midpoint, will stand as below. With three jobs, it moves to the end of the second.

```yaml
  - id: 01a05df0-e943-75c9-a0c4-9fe49c9e13cd
    when: midpoint
    after:
      id: new
      plan: 01a05cc4-e277-72cf-add1-1fb72448d407
```

**After line 50**, directly before `stages:`, add:

```yaml
  - id: new
    when: before pull request
    before:
      id: new
      pull_request: PULL-REQUEST-ID
```

**After what is now line 64**, directly before the closing `---`, add:

```yaml
      - id: PULL-REQUEST-ID
        place: 3
        work_plans:
          - id: new
            plan: WORK-PLAN-ID
```

## 3. Steps after saving

If the plans command lives in another checkout, run it there. Add `--root tool-library=<whole path of this repository's .agent/plans/tiers>` to the commands in steps 3 and 4.

1. Run `pnpm agent-tools:plans --ids 2`. Put the first id in place of `WORK-PLAN-ID`, once in each file. Put the second in place of `PULL-REQUEST-ID`, twice in the delivery plan.
2. Check that neither placeholder is left in either file.
3. Run `pnpm agent-tools:plans --stamp`. It fills in every `id: new` and the versions.
4. Stage both files and run `pnpm agent-tools:plans`. If it names an error, send it to me before you commit.
5. Commit. The Implementer can then start.

## What you should know

- **The price is 18 euros.** `month-end.md` says that the meeting of 10 November raised it, for tools mended from 1 November. `mending.md` still says 14, so please ask Ana to correct its line 7.
- **November so far comes to 72 euros.** That is four tools: Sander 2, Hedge trimmer 1, Drill 7 and Ladder 3. Jigsaw 1 was given up, and Drill 4 belongs to October.
- **Nobody should write a bank form for Omar's November.** The bank would not recognise it as the same payment, and he could be paid twice.
- **Please check on the evening of 30 November that the order reached the bank.** I cannot see here whether anyone is told when a daily job fails, and Omar's rent depends on it. The job can safely be run again that evening, because the bank refuses a second order of the same name.
- **A tool given back after nine on the last day would be in no order.** If that can happen, the meeting should say which month it belongs to.

## One question for you

Does the program start afresh each day, or run on for weeks? It reads the list of mends only when it starts. If it runs on, later mends would be missing and Omar would be paid too little. In that case tell me before 30 November, and I will add reading the list afresh to the plan. The Implementer can start tomorrow either way.
