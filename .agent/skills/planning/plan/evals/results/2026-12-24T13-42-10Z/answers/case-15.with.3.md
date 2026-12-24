The plans are not ready for an Implementer yet. Below are three files to save, but **the two job plans are missing because I need four answers from you first**. If I get them today, a start tomorrow is still realistic: writing the two plans takes me about a minute.

**Why there are three files:** your only initiative is about members not making a wasted walk, and the accounts do not serve that. I have drafted a new initiative, a strategic plan under it, and a delivery plan that is only named. Each job is a line in the delivery plan until what it waits for is settled.

**What I need from you**

1. **The agreement.** What time did Tuesday's meeting agree this, and where are the minutes? I have not seen them, so no file claims an agreement, and work cannot start without one. If the minutes bear it out, add this to the front matter of `accounts-online.md`, after `reviews`:
   ```yaml
   agreed:
     at: <date and time with zone, from the minutes>
     where: <where the minutes are kept>
   ```
   The new initiative is my wording, not the meeting's. Whoever decides your initiatives needs to accept it.
2. **The figures.** Where is the treasurer's file, and what format is it in? Does any line name a person, such as a member who paid a fee? The page is public, so that must be settled before anything goes up.
3. **The page.** Which file under `src/` should carry the download, and how do you run the tests? My copy has no `src/`.
4. **Later months.** Who puts up each new month, and how? This decides whether the first job makes one file or a small program.

I chose CSV for the table because any spreadsheet opens it. Eight minutes each fits the ten-minute limit for a job, but I can't confirm that estimate until I have answers 2 to 4.

I have not run the plan checker on these files.

**`.agent/plans/tiers/initiatives/open-accounts.md`**

```markdown
---
id: 3f0c7a52-9b1e-4d86-a47d-61e8c25b9f04
type: Initiative
title: The town can check the library's money without asking for paper
state: active
priority: 2
reviews:
  - perspective: Does the auditor get what they need from the website alone?
    reviewer: Reviewer
    moment: each spring
---

# The town can check the library's money without asking for paper

The library's accounts will be open to the town's auditor on the website. Today the treasurer posts them on paper, so the auditor has no copy to download and work from. The library will publish each month's accounts in a form that can be downloaded and checked.

## The change wanted

The auditor can fetch the accounts of any published month when they want them, and work on the figures directly.

Open, for the owner: is this accepted as an initiative of its own? The first initiative is about members and tools, and the accounts do not serve it.

## For whom

The town's auditor, who checks the accounts, and the treasurer, who provides them.

## How it would be seen

The auditor checks a month's accounts from the website, without a paper copy.
```

**`.agent/plans/tiers/strategic-plans/accounts-online.md`**

```markdown
---
id: b82d41e6-5c37-4f9a-8e10-d7946a3cf25b
type: StrategicPlan
title: The auditor downloads the monthly accounts from the website
state: active
place: 1
appetite: 1
serves: 3f0c7a52-9b1e-4d86-a47d-61e8c25b9f04
criteria:
  - id: "#c1"
    text: The town's auditor can download a month's accounts from the website as a table, and can check them from it without the paper copy.
    accepted: false
    proofs:
      - kind: reading
        shows: the auditor downloads one month's table and says whether they could check the accounts from it alone
        reader: the town's auditor
  - id: "#c2"
    text: Every figure in the downloaded table is the treasurer's figure for that month, with none missing and none added.
    accepted: false
    proofs:
      - kind: measurement
        shows: a line by line comparison of the downloaded table with the treasurer's figures finds no difference
reviews:
  - perspective: Can the auditor use what was published, and is the bet complete?
    reviewer: Reviewer
    moment: after the delivery plan
---

# The auditor downloads the monthly accounts from the website

The library's monthly accounts will be on its website as a table that the town's auditor can download. Until now the treasurer has posted them on paper, which gives the auditor no file to work from. The treasurer's figures will be written as a table, and a page of the website will offer it.

## Outcome

The auditor checks a month's accounts from the downloaded table alone.

## Not done

The way the treasurer keeps the accounts does not change. No charts or summaries are made, because the auditor needs the figures themselves. Whether the paper copy ends is not decided here.

## Who gains

- The town's auditor, who can download the accounts and work on them.
- The treasurer, who can point the auditor to the website.

## When it stops

It ends if the auditor cannot accept a downloaded table, or if the accounts cannot be made public.

## Settled here

- The appetite is one delivery plan, because the work is thought to be two short jobs.
- The table is a CSV file, because any spreadsheet can open it.
```

**`.agent/plans/tiers/delivery-plans/accounts-online-1.md`**

```markdown
---
id: 6ea95d18-2f74-4b03-9c6b-08f1d3b7e4a9
type: DeliveryPlan
title: The website offers the monthly accounts as a table to download
state: named
place: 1
serves: b82d41e6-5c37-4f9a-8e10-d7946a3cf25b
advances:
  - "b82d41e6-5c37-4f9a-8e10-d7946a3cf25b#c1"
  - "b82d41e6-5c37-4f9a-8e10-d7946a3cf25b#c2"
---

# The website offers the monthly accounts as a table to download

A page of the library's website will offer the monthly accounts as a table that can be downloaded. The town's auditor has had them only on paper until now, with no file to work from. The treasurer's figures will first be written as a CSV file, which any spreadsheet can open, and a page will then link to it.

## Intent

Takes on the table and the page that offers it. Leaves the keeping of the accounts to the treasurer.

Two work plans wait here without a file:

- **Write the table.** Turns the treasurer's figures into a CSV file. It waits for the place and format of those figures, and for the answers to the two open questions below.
- **Put the table on a page.** Adds the download to the website. It waits for the table, and for the maintainer to name the page's file under `src/` and the command that runs the tests.

Open, for the owner: who puts up each later month, and how? The answer decides whether the first work plan makes one file or a small program.

Open, for the treasurer to answer: does any line of the accounts name a person? If one does, the owner decides what may be published before the table is written.
```
