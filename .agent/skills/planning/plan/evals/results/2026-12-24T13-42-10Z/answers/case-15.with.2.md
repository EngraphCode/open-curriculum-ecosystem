I've written five files. An Implementer can start once you have done the first step below; the second is needed before the job reaches the figures.

**Before tomorrow**
1. **Record Tuesday's agreement.** Work here may start only under a plan that carries `agreed`, with the time and the place of the record. You gave me neither, so I left it out. From the minutes, add this to the front matter of `accounts-online-1.md`, just above `work_plan_reviews`:
   ```yaml
   agreed:
     at: <2026-11-17, with the time and zone from the minutes>
     where: <where the minutes are kept>
   ```
2. **Get the treasurer's figures to the Implementer.** They are not in the files I can see.

**Please check**
- **A new initiative.** Your only initiative is about wasted walks, which this doesn't serve. I wrote a small initiative and strategic plan above the work. Their wording and measures are mine, not the meeting's, so save them only if you agree.
- **The format.** I chose one CSV file, shown as a table on a new "Accounts" page with a download link. Ask the auditor now whether CSV suits them.
- **Private names.** Anyone can download the file, so the first job stops if a line names a private person.
- **The eight minutes.** I kept your estimate for each job. The website's code isn't in this copy, so I couldn't check it, and the plans say how to find the right folders.

**One question, which doesn't hold up the start:** who adds each later month's figures, the treasurer or you?

I haven't run the plan check. After saving, stage everything under `.agent/plans/tiers/` and run `pnpm agent-tools:plans` from the checkout that has that command. If that isn't this repository, add `--root tool-library=<whole path of this tiers folder>`. Mend any error before you commit.

**`.agent/plans/tiers/initiatives/open-accounts.md`**

```markdown
---
id: 3f6c1d92-8a47-4e0b-b5d3-72c9e1a4680f
type: Initiative
title: The town can check the library's money without asking for paper
state: active
priority: 2
reviews:
  - perspective: Does the auditor still have to ask the library for anything on paper?
    reviewer: Reviewer
    moment: once a year, after the town's audit
---

# The town can check the library's money without asking for paper

The library's accounts will be open to the town's auditor at any time, from anywhere. Today the treasurer posts them on paper, so the auditor depends on that paper to check them. A library that shares its tools on trust should be easy to check. The accounts will go where the auditor can fetch them without help, beginning with the library's own website.

## The change wanted

The auditor has the figures when they want them, in a form they can work with.

## For whom

The town's auditor, who checks the accounts, and the treasurer, who answers for them.

## How it would be seen

The auditor completes a year's check from what the library has published, and asks for no paper.
```

**`.agent/plans/tiers/strategic-plans/accounts-online.md`**

```markdown
---
id: c58e27b4-1f93-4d6a-9e70-4ab2d8f3165c
type: StrategicPlan
title: The auditor gets the monthly accounts from the website
state: active
place: 1
appetite: 1
serves: 3f6c1d92-8a47-4e0b-b5d3-72c9e1a4680f
criteria:
  - id: "#c1"
    text: The town's auditor has worked from the accounts downloaded from the website for two months in a row, and asked for neither month on paper.
    accepted: false
    proofs:
      - kind: measurement
        shows: the auditor's answer for each of the two months, saying that they used the downloaded table and needed no paper
reviews:
  - perspective: Does the auditor use the table, and is the bet finished?
    reviewer: Reviewer
    moment: after its delivery plan ends
---

# The auditor gets the monthly accounts from the website

The town's auditor will download the library's monthly accounts from its website. Until now the treasurer has posted them on paper, and figures on paper cannot be sorted or added up without copying them out again. The treasurer's figures will be put into one table, and the website will show that table and offer it as a file. One small piece of work should be enough to do this.

## Outcome

The auditor checks each month's accounts from the website's table.

## Not done

- No tool for the treasurer to enter figures. Later months are added to the same file by hand, which is enough for one set of figures a month. Open, for the owner: who adds each later month, the treasurer or the person who runs the software?
- No change to the paper accounts. Whether they go on is for the treasurer and the meeting.

## Who gains

- The town's auditor, who can fetch the accounts at any time and work on them.
- The treasurer, who can point to one place when asked for them.

## When it stops

It ends if the auditor says that they cannot accept accounts from a website, or if the meeting withdraws its decision to publish them.
```

**`.agent/plans/tiers/delivery-plans/accounts-online-1.md`**

```markdown
---
id: 70d9a3e6-5b2c-4f81-a64d-e813c7f0b92a
type: DeliveryPlan
title: The website shows the monthly accounts as a table to download
state: written
place: 1
serves: c58e27b4-1f93-4d6a-9e70-4ab2d8f3165c
kind: new work
criteria:
  - id: "#c1"
    text: A visitor who is not signed in can open the Accounts page on the live website, see the accounts as a table, and download them as a file that agrees with the treasurer's figures.
    proofs:
      - kind: measurement
        shows: the file downloaded from the live page is the same, byte for byte, as the merged accounts.csv, and its total for each month equals the treasurer's
advances:
  - "c58e27b4-1f93-4d6a-9e70-4ab2d8f3165c#c1"
reviews:
  - perspective: Is everything in this pull request fit for anyone to read, and does the page give the auditor the treasurer's figures unchanged?
    reviewer: Reviewer, who did none of the work
    moment: before the pull request is merged
    pull_request: "#A"
work_plan_reviews:
  - perspective: Is each criterion met, with its proof run as it is written?
    reviewer: Reviewer, who did none of the work
    moment: before the work plan is called done
briefed_by: Coordinator
checkpoints:
  - first work plan
  - tripwire
  - midpoint
  - pull request
stages:
  - [e1b4785f-c06d-43a9-8f12-95d7a26c3e08, 29af60c3-d7e5-4b18-bc94-1e6f83d50a7b]
midpoint: e1b4785f-c06d-43a9-8f12-95d7a26c3e08
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: plain
    work_plans:
      - e1b4785f-c06d-43a9-8f12-95d7a26c3e08
      - 29af60c3-d7e5-4b18-bc94-1e6f83d50a7b
edges: []
---

# The website shows the monthly accounts as a table to download

The library's website will have a page that shows the monthly accounts as a table, with a link to download it. The town's auditor needs the figures in a form they can work with, and until now they have been posted only on paper. One piece of work writes the treasurer's figures into a file. A second puts that file on a page. Both go out together, so the website never offers a page without its figures.

## Intent

Takes on the months that the treasurer has ready. Leaves later months, and any tool for entering them, outside this plan.

## Who gains

- The town's auditor, who can download the accounts and work on them.
- The treasurer, who can send anyone who asks to one page.
- Whoever keeps the website, who has one file to change when a month is added.

## Riskiest assumption

That a CSV file suits the auditor. [Write the table](../work-plans/accounts-online-1-01.md) makes the file that tests it: at the step back after that work, the Coordinator has the treasurer show the file to the auditor. The page does not wait for the answer, since another format would change the file and its link, and not the figures.

## When it stops

It stops if the treasurer withdraws the figures, or if they cannot be published without naming a private person.

## Settled here

- One CSV file holds every month, because any spreadsheet opens it and there is then one link to keep.
- One pull request carries both pieces of work, because neither is of use to the auditor alone.
```

**`.agent/plans/tiers/work-plans/accounts-online-1-01.md`**

```markdown
---
id: e1b4785f-c06d-43a9-8f12-95d7a26c3e08
type: WorkPlan
title: Write the treasurer's monthly accounts into one table file
number: 1
serves: 70d9a3e6-5b2c-4f81-a64d-e813c7f0b92a
criteria:
  - id: "#c1"
    text: For each month, accounts.csv has as many rows as the treasurer's figures have lines, and each column of amounts adds up to the same total.
    proofs:
      - kind: measurement
        shows: the counts and totals taken from the file equal those noted from the treasurer's figures before it was written
  - id: "#c2"
    text: Each row says what the treasurer's line says, and the file holds nothing else and names no private person.
    proofs:
      - kind: reading
        shows: each row read against its line in the treasurer's figures, with no difference and no private person's name found
        reader: Reviewer
edges: []
writes:
  - repository: tool-library
    search: the new file accounts.csv, in the folder under src/ whose files the website serves unchanged, such as its images
estimate_minutes: 8
---

# Write the treasurer's monthly accounts into one table file

The treasurer's monthly figures will be written into one file that any spreadsheet can open. The town's auditor is to download the accounts from the library's website, and there is no such file yet. The figures will be copied line by line, with the month beside each one, and then counted and added up against the treasurer's own, so that nothing is lost or changed on the way.

## Job

1. Find the folder under `src/` whose files the website serves unchanged.
2. Do what stands under "Proof first".
3. Write `accounts.csv` there, in UTF-8, with commas between the columns. The first row holds the headings: `month`, then the treasurer's own headings in their order.
4. Write one row for each line of the figures, oldest month first, in the treasurer's order. Write the month as `2026-10`. Copy the words as they are. Write amounts as plain numbers, with a point for decimals and no currency sign or thousands separator. Leave an empty cell empty. Leave out total lines.
5. Take the counts and totals from the file, and set them beside those noted first.
6. Note the file's path in the description of the pull request.

## Inputs

- The treasurer's figures, for every month that they have ready. They are not in the repository: the Coordinator hands them over with the brief.
- The website's code, under `src/`.

## Proof first

Before writing the file, note in the description of the pull request, for each month, how many lines the treasurer's figures have, without total lines, and the total of each column of amounts.

## Who gains

- The Implementer of the page, who has a finished file to show.
- The auditor, who can sort and add up the figures.

## When it stops

Stop and tell the Coordinator if the figures are not handed over, if a line names a private person, if the treasurer's own totals do not agree with their lines, or if no folder is served unchanged. Correct no figure: that is for the treasurer.

## Settled here

- Total lines are left out, because a spreadsheet that adds up the column would count them twice.
```

**`.agent/plans/tiers/work-plans/accounts-online-1-02.md`**

```markdown
---
id: 29af60c3-d7e5-4b18-bc94-1e6f83d50a7b
type: WorkPlan
title: Put the accounts table on a page with a download link
number: 2
serves: 70d9a3e6-5b2c-4f81-a64d-e813c7f0b92a
criteria:
  - id: "#c1"
    text: The Accounts page opens without signing in, and shows every row of accounts.csv.
    proofs:
      - kind: test
        shows: the page answers a visitor who is not signed in, and its table has the headings and rows of the file, in the same order
  - id: "#c2"
    text: The page's download link gives accounts.csv unchanged.
    proofs:
      - kind: test
        shows: what the link returns is the same, byte for byte, as the file in the repository
  - id: "#c3"
    text: A visitor can reach the Accounts page from the website's own menu.
    proofs:
      - kind: test
        shows: the menu holds a link named Accounts that leads to the page
edges:
  - kind: ordering
    plan: e1b4785f-c06d-43a9-8f12-95d7a26c3e08
    result: the finished file accounts.csv, and its path
writes:
  - repository: tool-library
    search: the new Accounts page, in the folder under src/ that holds the website's other pages
  - repository: tool-library
    search: the one place under src/ where the website's menu lists its pages, and where its pages are registered if that is separate
  - repository: tool-library
    search: one new test file for the Accounts page, beside the tests of the website's other pages
estimate_minutes: 8
---

# Put the accounts table on a page with a download link

The library's website will have an Accounts page that shows the monthly accounts and lets a visitor download them. The town's auditor needs to find the figures without help and take them away to work on. The page will be built as the website's other pages are, will draw its table from the finished accounts file, and will be linked from the menu. A test written first will show when it works.

## Job

1. Do what stands under "Proof first".
2. Add a page named `Accounts`, built in the way of the website's other pages and open to visitors who are not signed in.
3. Show on it the table, read from `accounts.csv`: its first row as headings, then every row in order.
4. Above the table, put a link with the words `Download the accounts (CSV)`, which leads to the file.
5. Add `Accounts` as the last entry of the website's menu.
6. Run the new test and the website's other tests.

## Inputs

- `accounts.csv`, made by [the work that writes the table](accounts-online-1-01.md), at the path noted in the description of the pull request.
- The website's pages, menu and tests, under `src/`.

## Proof first

Write one test file that checks the three criteria: the table, the download and the menu. Run it and see it fail because there is no page.

## Who gains

- The town's auditor, who can find the accounts, read them and download them.
- The treasurer, who has one address to give.

## When it stops

Stop and tell the Coordinator if the website's pages cannot read a file, or if it has no page open to visitors who are not signed in. Either would need a decision about the website that this plan does not make.

## Settled here

- The table is read from the file and never typed into the page, so that the two cannot differ.
```
