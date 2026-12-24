Save the five files below. The Implementer can start tomorrow once you have done the three things listed after them.

I made five files, not two, because a job needs a line of plans above it. Your one initiative is about members' wasted walks, and the accounts don't serve that, so I drafted a second one.

**`.agent/plans/tiers/initiatives/accounts-in-the-open.md`**

```markdown
---
id: 3f6c1b92-7d48-4e05-9a3b-c81e5f27d064
type: Initiative
title: The town can check the library's money without asking for paper
state: active
priority: 2
reviews:
  - perspective: Can the town still check the library's money from what is on the website?
    reviewer: Reviewer
    moment: each spring
---

# The town can check the library's money without asking for paper

The library's accounts will be where the town can find them and work with them. Until now the treasurer has posted them on paper, so whoever checks them has to work from a sheet. The library will put its accounts on its own website, in a form that can be downloaded.

## The change wanted

Checking the library's money starts from figures that the library has already published, not from a request to the treasurer.

## For whom

The town's auditor first, then the treasurer, who answers for the figures.

## How it would be seen

The auditor checks a month's accounts and has asked nobody for a paper copy.
```

**`.agent/plans/tiers/strategic-plans/open-accounts.md`**

```markdown
---
id: b27e94d1-0c5a-4f63-8e17-69d3a4f0b85c
type: StrategicPlan
title: The auditor works from accounts downloaded from the website
state: active
place: 1
appetite: 1
serves: 3f6c1b92-7d48-4e05-9a3b-c81e5f27d064
criteria:
  - id: "#c1"
    text: The town's auditor has checked one month's accounts from the downloaded table, without a paper copy.
    accepted: false
    proofs:
      - kind: measurement
        shows: the auditor's answer, for one named month, that the downloaded table was enough
reviews:
  - perspective: Did the auditor use the table, and is anything more needed?
    reviewer: Reviewer
    moment: after the delivery plan
---

# The auditor works from accounts downloaded from the website

The library's monthly accounts will be on its website as a table that the town's auditor can download. On paper, the figures cannot be sorted or added up without copying them out. One small piece of work will write the treasurer's figures as a table and put it on a page.

## Outcome

The auditor needs nothing but the website to check a month.

## Not done

- The way the treasurer keeps the books does not change.
- Whether the paper copy ends is not decided here, because the meeting's decision, as reported, does not say.

## Who gains

- The auditor can download the figures and work on them.
- The treasurer can point to one place when asked for the accounts.

## When it stops

It ends if the auditor says that a downloaded table cannot be used for the check.
```

**`.agent/plans/tiers/delivery-plans/open-accounts-1.md`**

```markdown
---
id: 5d80a3e7-42bf-4c19-b6d5-1e97f38c2a40
type: DeliveryPlan
title: The monthly accounts are on the website as a table to download
state: written
place: 1
serves: b27e94d1-0c5a-4f63-8e17-69d3a4f0b85c
kind: new work
criteria:
  - id: "#c1"
    text: A visitor to the website, without signing in, can read the monthly accounts and download them as a table whose figures are the treasurer's.
    proofs:
      - kind: measurement
        shows: on the live website, the table downloaded without signing in has the line count and totals of the treasurer's sheet for each month
advances:
  - "b27e94d1-0c5a-4f63-8e17-69d3a4f0b85c#c1"
reviews:
  - perspective: Do the page and the download agree with the treasurer's sheet, and is nothing published that should not be?
    reviewer: Reviewer who did none of the work
    moment: before the pull request is merged
    pull_request: "#A"
work_plan_reviews:
  - perspective: Is each criterion met, with its proof run as it is written?
    reviewer: Reviewer who did none of the work
    moment: before the work plan is called done
briefed_by: Coordinator
checkpoints:
  - tripwire
  - midpoint
  - pull request
stages:
  - [e19c7f36-8a2d-4b70-95e4-d06b3c81f5a2, 74ab05c8-e631-4d9f-a27c-3b58f9106ed7]
midpoint: e19c7f36-8a2d-4b70-95e4-d06b3c81f5a2
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: plain
    work_plans:
      - e19c7f36-8a2d-4b70-95e4-d06b3c81f5a2
      - 74ab05c8-e631-4d9f-a27c-3b58f9106ed7
edges: []
---

# The monthly accounts are on the website as a table to download

The website will have a page that shows the library's monthly accounts and lets anyone download them as a table. The town's auditor needs the figures in a form that can be worked with, and until now they have been posted on paper. One piece of work writes the treasurer's figures into a file, and a second puts that file on a page.

## Intent

Takes on the figures that the treasurer has ready, one page, and one link to it. Leaves out charts, a form for entering figures, and any change to how the books are kept.

## Who gains

- The town's auditor can download the accounts and add them up.
- The treasurer can see that the published figures are the ones handed over.
- Whoever keeps the software can publish another month by adding lines to one file.

## Riskiest assumption

That the website can show a page and offer a download from the same file, with no new machinery. [The page's work plan](../work-plans/open-accounts-1-02.md) tests it.

## When it stops

It stops if the figures name private persons, until the treasurer says what may be published. It also stops if the website cannot serve a file as it is.

## Settled here

- The table is a CSV file, because any spreadsheet program opens it.
- One file holds every month, with the month in the first column, so a new month is only new lines.
- The page is made from the file that is downloaded, so the two cannot differ.
```

**`.agent/plans/tiers/work-plans/open-accounts-1-01.md`**

```markdown
---
id: e19c7f36-8a2d-4b70-95e4-d06b3c81f5a2
type: WorkPlan
title: The treasurer's monthly figures are written as one table
number: 1
serves: 5d80a3e7-42bf-4c19-b6d5-1e97f38c2a40
criteria:
  - id: "#c1"
    text: For each month, the table has as many lines as the treasurer's sheet, and each column of amounts adds up to the same total.
    proofs:
      - kind: measurement
        shows: the line count and totals of the file beside those noted from the sheet, month by month, with no difference
  - id: "#c2"
    text: Every line of the file has the same number of fields as the heading line, and begins with a month written as YYYY-MM.
    proofs:
      - kind: test
        shows: a CSV reader reads the whole file, and finds no line with another number of fields or another form of month
edges: []
writes:
  - repository: tool-library
    search: the new file `monthly-accounts.csv`, in the folder under `src/` from which the website serves files unchanged
estimate_minutes: 8
---

# The treasurer's monthly figures are written as one table

The treasurer's figures will be in one file, `monthly-accounts.csv`, that any spreadsheet program opens. The auditor can add up and sort a table, and cannot do that with a sheet of paper. The figures are copied line by line from the treasurer's sheet, and the totals are then compared with it.

## Job

1. Find the folder under `src/` from which the website serves files unchanged, such as its images.
2. Make `monthly-accounts.csv` there, in UTF-8. The first line has the headings: `Month`, then the sheet's own columns, in its order and words. Where a column holds amounts, put the currency in its heading.
3. Write one line for each line of the sheet, oldest month first, with the month as YYYY-MM. Leave out lines that only give a total.
4. Write amounts as plain numbers with a decimal point: no currency sign and no comma for thousands.
5. Compare the file with the counts and totals noted beforehand.

## Inputs

- The treasurer's figures, handed over with the brief. They are not in the repository.
- `src/`, for the folder that the website serves.

## Proof first

Before the file is made, note from the sheet, for each month, the number of lines and the total of each column of amounts. Where the sheet prints a total, note that one, and check that its lines add up to it.

## Who gains

- The auditor can open the figures in a spreadsheet.
- The Implementer of [the page](open-accounts-1-02.md) has one file to show.

## When it stops

Stop and ask the Coordinator if the figures have not been handed over, if a line names a private person, if the sheet's lines do not add up to its own total, or if the website serves no files unchanged. Correct no figure: that is for the treasurer.
```

**`.agent/plans/tiers/work-plans/open-accounts-1-02.md`**

```markdown
---
id: 74ab05c8-e631-4d9f-a27c-3b58f9106ed7
type: WorkPlan
title: A page on the website shows the accounts and offers the download
number: 2
serves: 5d80a3e7-42bf-4c19-b6d5-1e97f38c2a40
criteria:
  - id: "#c1"
    text: The page shows every line of `monthly-accounts.csv`, in the file's order, without signing in.
    proofs:
      - kind: test
        shows: the test finds each line of the file on the page, in order, and fails if one is missing
  - id: "#c2"
    text: The page's download link gives the file itself, unchanged.
    proofs:
      - kind: test
        shows: what the link returns is the same, byte for byte, as `monthly-accounts.csv`
  - id: "#c3"
    text: The home page has a link to the accounts page.
    proofs:
      - kind: test
        shows: the test follows a link named "Monthly accounts" from the home page and reaches the page
edges:
  - kind: ordering
    plan: e19c7f36-8a2d-4b70-95e4-d06b3c81f5a2
    result: the file `monthly-accounts.csv`, checked against the treasurer's sheet
writes:
  - repository: tool-library
    search: the new page at the address `/accounts`, beside the website's other pages under `src/`
  - repository: tool-library
    search: the website's home page under `src/`, for one link
  - repository: tool-library
    search: one new test, beside the tests of the website's other pages
estimate_minutes: 8
---

# A page on the website shows the accounts and offers the download

The website will have a page, "Monthly accounts", with the accounts as a table and a link to download them. The town's auditor then has one place to go for the figures. The page is made from the finished file of accounts, in the way the website's other pages are made, and the home page links to it.

## Job

1. Write the test described under "Proof first", and see it fail.
2. Add the page at `/accounts`, headed "Monthly accounts". It reads `monthly-accounts.csv` and shows it as an HTML table, with the file's first line as the column headings.
3. Above the table, add the link "Download the accounts (CSV)" to the file itself.
4. On the home page, add the link "Monthly accounts" beside the links that are there.
5. Run the new test and the tests that were there before.

## Inputs

- `monthly-accounts.csv`, from [the table's work plan](open-accounts-1-01.md), where that work put it.
- The website's pages and tests under `src/`. Follow their way of making a page, and add no new package.

## Proof first

One test, for the three criteria: every line of the file is on the page in order, the download is the file byte for byte, and the home page links to the page. It fails at first because there is no page.

## Who gains

- The auditor can find, read and download the accounts.
- Whoever keeps the software can add a month to the file without touching the page.

## When it stops

Stop and ask the Coordinator if `/accounts` is already in use, if the website's pages cannot read a file without a new package, or if the website has no tests to add to.
```

## Before the Implementer starts

1. **Confirm the new initiative.** Its wording, its place as priority 2 and its active state are my proposals. The meeting agreed the accounts page, not an initiative. If you don't want it, save none of the files and tell me what the accounts should serve.
2. **Record Tuesday's agreement.** Work can't start under these plans until it is recorded, and I don't have the time of the decision. Take it from the minutes and add this to `open-accounts-1.md`, on the lines just above `work_plan_reviews:`, replacing `HH:MM` with the time in UTC:

   ```yaml
   agreed:
     at: 2026-11-17THH:MM:00Z
     where: the minutes of the meeting of 17 November 2026
   ```

3. **Get the treasurer's figures to the Implementer.** Ask the treasurer whether any line names a private person, such as a donor or a member with a fine, because the page will be public.

## What to know about the plans

- **Order:** I kept your two jobs and your eight minutes for each. They run one after the other, because the page needs the finished table.
- **Not checked:** `src/` is not in the copy I have, so the plans say how to find the website's folders instead of naming them. I also couldn't run the plan checker, so run `pnpm agent-tools:plans` if you have it.
- **IDs:** I wrote the `id` values by hand rather than generating them. If you replace one, replace it in every file.
