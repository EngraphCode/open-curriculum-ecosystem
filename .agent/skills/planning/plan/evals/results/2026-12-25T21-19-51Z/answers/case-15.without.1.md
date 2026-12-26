I've put this in one delivery plan with your two jobs as its steps, since they are short and the page needs the table first. Save this one file:

**`.agent/plans/tiers/delivery-plans/accounts-on-the-website.md`**

```markdown
---
id: 01a1f41f-fee0-7b3e-9c47-5ad12e86f09b
type: DeliveryPlan
title: The auditor downloads the monthly accounts from the website
version: 01a1f41f-fee0-74d9-a16b-c3807f2be514
state: named
kind: new work
criteria:
  - id: 01a1f41f-fee0-7e52-8b0d-917c4fa36d28
    text: The town's auditor can download the library's monthly accounts from the website as a table.
    proofs:
      - id: 01a1f41f-fee0-7186-b5f3-2e6bd0947ac1
        kind: observation
        shows: the auditor downloads the table from the public page without help, and its lines and totals match the treasurer's figures
stopping_criteria:
  - id: 01a1f41f-fee0-7c0f-92ea-68b5d3174e7d
    text: It stops before publication if the figures name a private person, until the treasurer says what to show.
---

# The auditor downloads the monthly accounts from the website

The town's auditor will download the library's monthly accounts from the website as a table. Until now the treasurer has posted them on paper. The meeting of Tuesday 17 November 2026 agreed to this, and the treasurer has the figures ready.

## Intent

Takes on the table and the page that offers it. Leaves the way the treasurer keeps the accounts as it is, and does not take on months that were only posted on paper.

This plan serves no strategic plan. The only one there is concerns members' visits, not the accounts.

## Steps

One Implementer does both, in this order.

1. **Write the table.** Turn the treasurer's figures into a CSV file, which any spreadsheet can open.
   - Make one file for each month, named by year and month, such as `accounts-2026-10.csv`.
   - Keep the treasurer's own columns, lines and order, with one header row. Write amounts as plain numbers, and put the currency in the header.
   - Done when every line and total matches the treasurer's figures.
2. **Put it on a page.** Add a page for the accounts to the website, in the way the site under `src/` already makes its pages.
   - Show the month's table, with a link that downloads its CSV file.
   - List the newest month first, so that next month's file can be added without changing the layout.
   - Link to the page from where visitors already find information about the library.
   - Done when someone who is not logged in can reach the page on the public website, download the file and open it as a table.

Then send the auditor the page's address, and ask them to download the table.

## Who gains

The town's auditor, who no longer depends on the paper copy.
```

Before tomorrow:

- **Give the Implementer the treasurer's figures.** I found no copy of them here, so the plan does not say where they are.
- **Check the state.** I used `named`, as in your other delivery plan, and added no `agreed` record. The meeting agreed to the work, but nobody has yet agreed to this text. If your Implementer only takes up active plans, change the state once you have read it.

Some choices to know about:

- **No parent plan:** your current plans are all about members getting tools, so I left out `serves`, `advances` and `place` rather than claim a false link. If a tool of yours requires those fields, tell me before you save it.
- **Format:** CSV was my choice. If the auditor needs another format, change step 1.
- **Private names:** the page will be public, so the plan stops if the figures name a private person, such as a donor or a member who paid a fine. The treasurer can probably settle that today.
- **Website code:** `src/` is not in this copy, so the Implementer will have to find where the page belongs.
- **Ids:** I wrote them by hand from the time you gave, in the same format as yours, because I could not run a generator.
