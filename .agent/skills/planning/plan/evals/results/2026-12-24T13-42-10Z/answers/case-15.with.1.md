I've written five files that set this up, but **work can't start until you add the meeting's agreement to file 2.** I haven't run the plan check, and I couldn't see `src/`.

The two jobs need plans above them. The only initiative you have is about members' wasted walks, and the accounts don't serve that, so I wrote a new initiative and a strategic plan.

## Before tomorrow
1. **Add the agreement.** I don't have the meeting's time or where its words are kept. If the minutes record the decision, add this to file 2, just above the closing `---`, with the real time and place:
   ```yaml
   agreed:
     at: 2026-11-17T18:00:00Z   # replace with the real time
     where: the minutes of the November meeting   # correct if kept elsewhere
   ```
2. **Confirm the new initiative.** The meeting agreed to publish the accounts, but the initiative's wording and its priority of 2 are mine. Save it only if you, or whoever decides initiatives, accept it.
3. **Give the Implementer and the Reviewer the treasurer's sheet.** Ask the treasurer first whether it names any private person, because publishing can't be reliably undone.
4. **Run the check.** Stage the files, then run `pnpm agent-tools:plans` where you normally do.

## What I decided
- **The table** is one CSV file, `accounts.csv`, with the columns `month,line,amount`.
- **The page** is at `/accounts` and has a download link. It doesn't show the figures on the page itself.
- **The estimates** are your eight minutes each. The Implementer finds the exact folders by a stated search, and stops if the result isn't clear.

## One question that can wait
Who adds each new month's rows? It's recorded in file 2 and doesn't hold up this work.

## Files

**1. `.agent/plans/tiers/initiatives/money-can-be-checked.md`**

```markdown
---
id: 3f7c1e92-5b08-4d6a-9e21-c84b0a7d5f36
type: Initiative
title: The town's auditor can check the library's money without asking for papers
state: active
priority: 2
reviews:
  - perspective: Can the auditor check the accounts from what the library publishes?
    reviewer: Reviewer
    moment: each spring
---

# The town's auditor can check the library's money without asking for papers

The town's auditor will be able to check the library's money from what the library publishes. Today the monthly accounts are posted only on paper, so the auditor cannot take them away as figures to work with. The library will put its accounts where the auditor can fetch them at any time.

## The change wanted

The accounts are at hand whenever the auditor wants them, in a form that can be worked with.

## For whom

The town's auditor, and the treasurer, who answers for the figures.

## How it would be seen

The auditor checks a year of the library's accounts without asking anyone for a copy.
```

**2. `.agent/plans/tiers/strategic-plans/accounts-on-the-website.md`**

```markdown
---
id: b61d0f4e-92a7-4c35-8f1b-07e5d3c9a248
type: StrategicPlan
title: The monthly accounts can be downloaded from the website
state: active
place: 1
appetite: 1
serves: 3f7c1e92-5b08-4d6a-9e21-c84b0a7d5f36
criteria:
  - id: "#c1"
    text: The town's auditor can check a month's accounts from the table on the website, with no other copy of them.
    accepted: false
    proofs:
      - kind: reading
        shows: the auditor downloads the table, opens it, and finds in it each figure needed to check one month
        reader: the town's auditor
reviews:
  - perspective: Did the auditor get what the check needs, and is anything more worth doing?
    reviewer: Reviewer
    moment: after the delivery plan
---

# The monthly accounts can be downloaded from the website

The library's monthly accounts will be on its website as a table that the town's auditor can download. Until now the treasurer has posted them on paper, where the figures can be read but not taken away. The treasurer's figures will be put into one plain table file, and a page on the website will offer it.

## Outcome

The auditor can check a month's accounts from the downloaded table alone.

## Not done

- The way the treasurer keeps the accounts does not change.
- Whether the paper copy ends is not decided here, since no decision on it is known.
- No charts or summaries are made, since the auditor needs the figures.

## Who gains

- The town's auditor, who can fetch the accounts at any time and work with the figures.
- The treasurer, who can point to one place for them.

## When it stops

It ends if the auditor cannot use a downloaded table, or if the accounts may not be made public.

## Settled here

- One delivery plan is enough, because the work is one table and one page.
- Open, for the owner: who adds each later month to the table, and by which day of the month? The first publication does not wait for the answer.
```

**3. `.agent/plans/tiers/delivery-plans/accounts-on-the-website-1.md`**

```markdown
---
id: 5e28a9c7-1d63-4fb0-a7c4-92f06b8e1d3a
type: DeliveryPlan
title: The auditor downloads the accounts from a page on the website
state: written
place: 1
serves: b61d0f4e-92a7-4c35-8f1b-07e5d3c9a248
kind: new work
criteria:
  - id: "#c1"
    text: Anyone can download the accounts table from the website without signing in.
    proofs:
      - kind: measurement
        shows: on the public website, in a browser that is not signed in, the link on the accounts page downloads accounts.csv
  - id: "#c2"
    text: The downloaded table has the same figures as the treasurer's sheet.
    proofs:
      - kind: measurement
        shows: the downloaded file, read line by line against the sheet, has no line missing, added or different
advances:
  - "b61d0f4e-92a7-4c35-8f1b-07e5d3c9a248#c1"
reviews:
  - perspective: Is every figure right, and is there nothing about a private person in what will be public?
    reviewer: Reviewer who did none of the work
    moment: before the pull request opens
    pull_request: "#A"
  - perspective: Does the public website meet both criteria?
    reviewer: Reviewer who did none of the work
    moment: after the pull request is merged and the website is updated
work_plan_reviews:
  - perspective: Is each criterion met, with its proof run as it is written?
    reviewer: Reviewer who did none of the work
    moment: when the work plan's own proofs pass, before it is called done
briefed_by: Coordinator
checkpoints:
  - first work plan
  - tripwire
  - midpoint
  - pull request
stages:
  - [c904e7b2-6a1f-4853-b2d9-4e7f13a0c865, 17ab5d30-e8c4-4296-9d07-a35c6f2b81ee]
midpoint: c904e7b2-6a1f-4853-b2d9-4e7f13a0c865
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: plain
    work_plans:
      - c904e7b2-6a1f-4853-b2d9-4e7f13a0c865
      - 17ab5d30-e8c4-4296-9d07-a35c6f2b81ee
edges: []
---

# The auditor downloads the accounts from a page on the website

The website will have an accounts page from which the town's auditor can download the library's monthly accounts. The accounts are now posted only on paper, so the auditor cannot take the figures away to work with. The treasurer's figures will first be written into one table file and checked against the treasurer's sheet. A page with a link to that file will then be added, and both will go out together.

## Intent

Takes on the months that are on the treasurer's sheet now. Leaves out the adding of later months, and any change to the paper copy.

## Who gains

- The town's auditor, who can download the figures and open them in a spreadsheet.
- The treasurer, who can send people to one page.
- Those who maintain the website, who have one file to add later months to.

## Riskiest assumption

That the treasurer's sheet can be written as a plain table with nothing lost. [The work plan that writes the table](../work-plans/accounts-on-the-website-1-01.md) tests it first.

## When it stops

It stops if the sheet has something about a private person, until the treasurer says what may be published. It stops also if the website cannot offer a file for download.

## Settled here

- Both work plans go in one pull request, so that the table is never public before it has been checked and has its page.
- The treasurer's sheet is handed to the Implementer and the Reviewer with their briefs and is not put in the repository, since it has not been checked for publication.
```

**4. `.agent/plans/tiers/work-plans/accounts-on-the-website-1-01.md`**

```markdown
---
id: c904e7b2-6a1f-4853-b2d9-4e7f13a0c865
type: WorkPlan
title: The treasurer's accounts are written as one table file
number: 1
serves: 5e28a9c7-1d63-4fb0-a7c4-92f06b8e1d3a
criteria:
  - id: "#c1"
    text: Each line of the treasurer's sheet that has a figure is one row of accounts.csv, with the same month, name and amount, and there are no other rows.
    proofs:
      - kind: measurement
        shows: the number of rows under the header equals the count made from the sheet beforehand, and a reading of each row against the sheet finds no difference
  - id: "#c2"
    text: The file can be read as a table by a program.
    proofs:
      - kind: test
        shows: a CSV reader finds the header month,line,amount, three values in every row, each month as YYYY-MM and each amount as a number with two decimals
edges: []
writes:
  - repository: tool-library
    search: the file accounts.csv, new, in the one folder under src/ whose files the website serves unchanged
  - repository: tool-library
    search: one new test for accounts.csv, in the place where the website's existing tests are
estimate_minutes: 8
---

# The treasurer's accounts are written as one table file

The library's monthly accounts will be in one table file that any spreadsheet can open. They are now only on the treasurer's sheet, which the town's auditor cannot download. Each line of the sheet that has a figure will be copied into the file as one row, and the rows will then be read back against the sheet.

## Job

1. Find the one folder under `src/` whose files the website serves unchanged, such as its images.
2. Make the proofs below.
3. Create `accounts.csv` there, with the header `month,line,amount`.
4. Write one row for each line of the sheet that has a figure, totals and balances included, in the sheet's order.
5. Run the test, and read each row back against the sheet.

## Inputs

- The treasurer's sheet, handed over with the brief. It is not in the repository.
- The website's code, under `src/`.
- `month` is written as YYYY-MM, and `line` in the sheet's own words.
- `amount` has a point and two decimals, with no currency sign and no mark between thousands. Money paid out has a minus sign. Totals and balances keep the sign they have on the sheet.
- The file is UTF-8. A value that has a comma or a quotation mark is quoted as CSV requires.

## Proof first

Count the lines of the sheet that have a figure, and write the count down. Write the test for criterion 2, that a program can read the file as a table, and see it fail because there is no file.

## Who gains

- The town's auditor, who will have figures to work with.
- The Implementer of the page, who has a file to link to.

## When it stops

Stop, and tell the Coordinator, if:

- the sheet names a private person or shows an account number;
- a line cannot be read with certainty, or does not fit the three columns;
- there is no such folder under `src/`, or more than one.

## Settled here

- The file is CSV, because any spreadsheet opens it and it needs no new software.
- All months are in one file, so that the link never changes.
```

**5. `.agent/plans/tiers/work-plans/accounts-on-the-website-1-02.md`**

```markdown
---
id: 17ab5d30-e8c4-4296-9d07-a35c6f2b81ee
type: WorkPlan
title: A page on the website offers the accounts table for download
number: 2
serves: 5e28a9c7-1d63-4fb0-a7c4-92f06b8e1d3a
criteria:
  - id: "#c1"
    text: The page at /accounts opens without signing in, and its link gives the whole of accounts.csv.
    proofs:
      - kind: test
        shows: with no one signed in, a request for /accounts succeeds, and the file at its link is the same, byte for byte, as accounts.csv in the repository
  - id: "#c2"
    text: A visitor can reach the accounts page from the home page.
    proofs:
      - kind: test
        shows: the home page has a link with the words Monthly accounts that leads to /accounts
edges:
  - kind: ordering
    plan: c904e7b2-6a1f-4853-b2d9-4e7f13a0c865
    result: the file accounts.csv, checked against the treasurer's sheet
writes:
  - repository: tool-library
    search: the new page at /accounts, under src/ where the website's other public pages are, and the list of pages if the website keeps one
  - repository: tool-library
    search: the home page under src/, or the menu that it shows, for one link
  - repository: tool-library
    search: one new test for the accounts page, in the place where the website's existing tests are
estimate_minutes: 8
---

# A page on the website offers the accounts table for download

The website will have a page called Monthly accounts, with a link that downloads the library's accounts as a table. Without it the town's auditor would have no way to find the file. The page will be made in the same way as the website's other public pages, and the home page will link to it.

## Job

1. Find how the website's existing public pages are made, under `src/`.
2. Write the tests below.
3. Add a page at `/accounts` in that same way, with the heading "Monthly accounts".
4. Put on it the sentence "The library's accounts, month by month, as a table that opens in any spreadsheet."
5. Under it, put a link to `accounts.csv` with the words "Download the accounts (CSV)", which downloads the file under that name.
6. Add a link to the page, with the words "Monthly accounts", after the last link in the home page's menu or, if it has no menu, at the foot of the home page.
7. Run the new tests and the website's existing ones.

## Inputs

- `accounts.csv`, made by [the work plan that writes the table](accounts-on-the-website-1-01.md).
- The website's code and its existing public pages, under `src/`.

## Proof first

Write the tests for both criteria, that the page gives the whole file and that the home page links to it. See them fail because there is no page.

## Who gains

- The town's auditor, who can find and download the accounts.
- The treasurer, who has a page to send people to.

## When it stops

Stop, and tell the Coordinator, if:

- `/accounts` is already in use;
- the website has no public pages, or makes them in more than one way;
- the page would need new software.

## Settled here

- The page links to the table and does not show its figures, because a download is what was asked for and a second copy could come to differ.
```
