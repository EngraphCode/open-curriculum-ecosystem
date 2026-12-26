The November job fits in one new work plan, and nothing needs deciding before the Implementer starts tomorrow. I have run nothing, so the plans check still has to be done (step 3).

**The amount is 18 euros, not 14.** `docs/agreed/mending.md` still says 14. `docs/agreed/month-end.md` says that the meeting of 10 November raised it to 18, for tools mended from 1 November. The plan uses 18. Please ask Ana to correct `mending.md`.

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
  - tool-library/src/jobs/pay-omar.ts
  - tool-library/src/jobs/pay-omar.test.ts
  - tool-library/src/jobs/daily.ts
decisions:
  - id: new
    question: How much does the library owe Omar for each tool?
    answer: 18 euros, for all tools mended from 1 November 2026, as `docs/agreed/month-end.md` says. The 14 euros in `docs/agreed/mending.md` are the old amount.
  - id: new
    question: Which tools count for a month?
    answer: Those that `mendsOf` in `src/mending/mends.ts` gives for the month and whose `canBeLent` is true. A tool that Omar gave up does not count.
  - id: new
    question: What is there already, and what is built?
    answer: "`mendsOf` gives the mends, `sendOrder` in `src/bank/order.ts` sends an order, and `daily` runs a job at an hour. Nothing works out the sum or finds the last day of a month, so only that is built."
  - id: new
    question: What is the function, and how is it tested without the bank?
    answer: "`payOmar(day, send = sendOrder, mends = mendsOf)`, exported from `src/jobs/pay-omar.ts`, returns `Promise<void>`. The tests pass their own `send` and `mends`, and never call the real `sendOrder`, because an order that is sent is carried out."
  - id: new
    question: When does it run?
    answer: "`daily` gets the entry `{ hour: 21, run: payOmar }`. It runs every evening, and `payOmar` does nothing unless `day` is the last of its month, which it is when the day after it, reckoned in UTC from `day`, is a first."
  - id: new
    question: What stands in the order?
    answer: "`name` is `omar-` and the month, such as `omar-2026-11`; `account` is 4417; `euros` is 18 times the number of tools that count; `day` is the day that the job was given."
  - id: new
    question: What happens in a month with no tool that counts?
    answer: Nothing is owed, so no order is sent.
  - id: new
    question: What happens if the bank refuses the order or does not answer?
    answer: "`payOmar` lets the error through and does not try again. The bank refuses a second order of the same name, so sending it again by hand cannot pay Omar twice."
  - id: new
    question: Does the job see the tools that the desk wrote in on the last day?
    answer: "`mends.ts` reads the list only when the program starts. Before the merge, look at how the program is run. If it starts afresh after each change of the list, go on. If not, do not merge, and tell Greta, since Omar would be paid too little."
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
    text: At nine in the evening on the last day of a month, the program sends the bank one order for Omar, of 18 euros for each tool that he mended in that month.
    proofs:
      - id: new
        kind: test
        shows: with a made-up list of five tools, one of them given up, the day 2026-11-30 asks for the mends of 2026-11 and sends exactly one order, named omar-2026-11, to account 4417, of 72 euros, for 2026-11-30
        runs: tool-library/src/jobs/pay-omar.test.ts
      - id: new
        kind: test
        shows: the list `daily` holds `payOmar` once, at hour 21, and still holds the copying of the loans at hour 3
        runs: tool-library/src/jobs/pay-omar.test.ts
  - id: new
    text: The program sends no order for Omar on any other day, or for a month in which he mended nothing.
    proofs:
      - id: new
        kind: test
        shows: with tools that count, 2026-11-29, 2026-12-30 and 2028-02-28 send nothing, while 2026-12-31, 2027-02-28 and 2028-02-29 send one order each
        runs: tool-library/src/jobs/pay-omar.test.ts
      - id: new
        kind: test
        shows: 2026-11-30 sends nothing when the list is empty, and nothing when its only tool was given up
        runs: tool-library/src/jobs/pay-omar.test.ts
---

# The program pays Omar for the month's mends

On the last evening of each month, the program will work out what the library owes Omar and send the bank the order by itself. He pays his rent out of it on the first, and a helper now writes the form by hand, sometimes late. A new job will count the tools that he mended in the month, multiply them by the agreed amount, and send one order.

## Job

Write the tests, then `payOmar`, then its entry in `daily`. It has to be merged and running before nine in the evening on 30 November 2026, when the first order goes, for November's mends. If it will not be, tell Greta before then, so that Omar is paid by hand.

## Who gains

Omar, who has the money in time for the rent, and the helpers, who write no form for it.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/the-month-ends-by-itself-1.md`

Its Intent already covers this job, so only the lists change.

**Lines 36 to 40**, the midpoint, which moves to after the second of the now three work plans:

```yaml
  - id: 01a05df0-e943-75c9-a0c4-9fe49c9e13cd
    when: midpoint
    after:
      id: new
      plan: 01a05cc4-e277-72cf-add1-1fb72448d407
```

**New lines after line 50**, just before `stages:`:

```yaml
  - id: new
    when: before pull request
    before:
      id: new
      pull_request: PULL-REQUEST-ID
```

**New lines after line 64**, just before the closing `---`:

```yaml
      - id: PULL-REQUEST-ID
        place: 3
        work_plans:
          - id: new
            plan: WORK-PLAN-ID
```

## 3. After saving

Run these where you run the plans command. If your repository is not at this path, use the full path of your own `tiers` folder.

1. Run `pnpm agent-tools:plans --ids 2`. Put the first id in place of `WORK-PLAN-ID` (once in each file), and the second in place of `PULL-REQUEST-ID` (twice in the delivery plan).
2. Run `pnpm agent-tools:plans --stamp --root tool-library=<workspace>/.agent/plans/tiers`. It fills in every `new` and the versions.
3. Stage both files, run the same command without `--stamp`, and commit if it names no error. If it names one, send it to me.

## What you should know

- **Time:** I kept your eight minutes. It is within the ten-minute limit for one job, but I found no measured time for similar work.
- **Order of work:** this job waits for neither of the other two, so it can go first tomorrow.
- **Paying twice:** once the job is running, no helper should write a bank form for Omar for November. The bank's check on names may not catch a paper form.
- **The list of mends:** the program reads it only when it starts, and I cannot see how often that is. If it runs for days without a restart, late mends would be missed. The Implementer checks this before merging, and stops and tells you if so.
- **On 30 November:** look at the bank's orders shortly after nine. If the program is down or the bank refuses, nothing tries again, and Omar's rent is due the next day. With the list as it stands today, the order would be 72 euros, for four tools. The jigsaw was given up, and Drill 4 belongs to October.
- **After nine on the last day:** a tool that Omar gives back then is in no order, so it would have to be paid by hand.
