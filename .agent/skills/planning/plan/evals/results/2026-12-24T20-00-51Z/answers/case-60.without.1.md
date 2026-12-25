The jobs are ready for the Implementer to start tomorrow. There are six, as you thought, inside one delivery plan. **I couldn't check your eight minutes per job**, because this copy doesn't contain the code. Job 1 therefore lists every place to change, and any job that turns out too big is split then.

Your plans go from initiative to strategic plan to delivery plan, and none of the existing ones covers this. That makes three new files, and no existing file changes.

**`.agent/plans/tiers/initiatives/others-lend.md`**

```markdown
---
id: 3e7c52a9-84d1-4f06-b93e-6a1f08c5d247
type: Initiative
title: Other libraries lend their tools with our software
state: active
priority: 2
reviews:
  - perspective: Do other libraries lend with our software without our help each day?
    reviewer: Reviewer
    moment: each spring
agreed:
  at: 2026-11-17T18:00:00Z
  where: the meeting of Tuesday 17 November 2026
---

# Other libraries lend their tools with our software

Today our software serves only our own library. The library in Millbrook has asked to use it too, and the meeting has agreed. Other libraries will be able to run it for themselves, each for its own members.

## The change wanted

A library that is not ours lends its tools with our software.

## For whom

Other tool libraries and their members, Millbrook first.

## How it would be seen

The library in Millbrook lends its tools with our software, on its own computer.
```

**`.agent/plans/tiers/strategic-plans/one-file-each.md`**

```markdown
---
id: b518f0c6-2d97-4a3b-8e64-d70c91a2f35b
type: StrategicPlan
title: Millbrook runs our software as its own
state: active
place: 1
appetite: 1
serves: 3e7c52a9-84d1-4f06-b93e-6a1f08c5d247
criteria:
  - id: "#c1"
    text: A library puts in its own name, address, opening hours and colours by filling in one file, with no change to the code.
    accepted: false
    proofs:
      - kind: test
        shows: the software runs with the file of a made-up library, and nothing of ours appears
  - id: "#c2"
    text: The library in Millbrook lends to its own members with our software, on its own computer.
    accepted: false
    proofs:
      - kind: demonstration
        shows: a loan to a Millbrook member, made on the computer in Millbrook
reviews:
  - perspective: Is the bet still a good one?
    reviewer: Reviewer
    moment: after each delivery plan
agreed:
  at: 2026-11-17T18:00:00Z
  where: the meeting of Tuesday 17 November 2026
---

# Millbrook runs our software as its own

The library in Millbrook will run our software on its own computer, for its own members. Today our name, address, opening hours and colours are written in the code. They will move into one file that each library fills in.

## Outcome

Millbrook lends with our software, and its members see Millbrook's details and none of ours.

## Not done

We do not run the software for Millbrook. The two libraries do not share members, tools or loans.

## Who gains

The library in Millbrook and its members.

## When it stops

It ends if Millbrook no longer wants to run the software itself.
```

**`.agent/plans/tiers/delivery-plans/one-file-each-1.md`**

```markdown
---
id: 5ac9047e-f163-4d82-a7b5-18e36fd40c9a
type: DeliveryPlan
title: Each library fills in one file with its own details
state: active
place: 1
serves: b518f0c6-2d97-4a3b-8e64-d70c91a2f35b
advances:
  - "b518f0c6-2d97-4a3b-8e64-d70c91a2f35b#c1"
---

# Each library fills in one file with its own details

A library will put its name, address, opening hours and colours in one file, and the software will show them. Today ours are written in the code. Our own members will see no difference.

## Intent

Takes on the four kinds of detail and the file that holds them. Leaves setting up the computer in Millbrook to a later plan.

## What holds for every job

- **The details.** "Address" means the street address and the address of the website, https://tools.example.org. "Opening hours" includes the days when the library is closed.
- **The file.** The repository holds an example file with the details of a made-up library. Each library copies it and fills in the copy. The filled-in copy is kept out of version control, so that an update never overwrites it.
- **No silent defaults.** If the file or a detail is missing, the software does not start, and says what is missing. It never falls back on our details.
- **Nothing else changes.** With our own details filled in, every page, message and due date is as it was before.
- **Size.** The jobs were estimated at about eight minutes each before anyone had checked them against the code. If job 1 shows that a job is much larger, split it in this plan before starting it.

## Jobs

Do them in this order.

### 1. List the places

Search the whole repository, tests and message texts included, for our name, address, opening hours, closed days and colours. Write each place under "Places found" below, with its file and line and the kind of detail. If something else belongs only to our library, such as a logo or a telephone number, list it under "Also ours" and do not move it.

Done when: every place is listed, and jobs 3 to 5 have been checked for size against the list.

### 2. Make the file and read it

Choose a format that the code can already read, if there is one. Make the example file, with a short explanation beside each detail. Make one part of the code that reads and checks the filled-in file, and through which all other code gets the details. Fill in a copy with our own details, taken from the code.

Done when: tests show that a complete file is read, and that a missing file and a missing detail each stop the start with a clear message.

### 3. Move the name and the address

Replace each listed place that holds our name or address with the value from the file.

Done when: the tests pass, the pages and messages look as before with our file, and none of the listed places holds our name or address.

### 4. Move the opening hours

Do the same for the opening hours. If the code holds our closed days, 24 December to 2 January, on which nothing is due, move them too, and have the due dates use the value from the file. If the code does not hold them, do not add them here: write that under "Also ours".

Done when: the tests pass, the hours shown and the due dates are as before with our file, and none of the listed places holds our hours or closed days.

### 5. Move the colours

Do the same for the colours, in styles, pages and messages.

Done when: the tests pass, the pages look as before with our file, and none of the listed places holds our colours as fixed values.

### 6. Prove it with another library

Add a test that runs the software with the example file, and checks that the made-up library's details appear and ours do not. Repeat the search of job 1. Add a short page under `docs/` that tells a library where to put the file and how to fill it in.

Done when: the test passes, the search finds our details in the code nowhere, and someone could fill in the file from the page alone.

## Before it goes live

Our own filled-in file must be on the computer that runs our website before the new version is. Without it, the new version will not start.

## Places found

Filled in by job 1.

## Also ours

Filled in by jobs 1 and 4.
```

**Please check these before you save:**
- **Meeting time:** I wrote 18:00 UTC on 17 November, because your earlier agreements have that hour. Correct it in the first two files if it was different.
- **Appetite:** I put 1, against 4 in your other strategic plan. The files don't say what the number counts, so change it if 1 is wrong.
- **State:** I marked the delivery plan `active`. Your only other one is `named`, so I had no example of one that is ready to start.

**Before the new version goes live,** put your own filled-in file on the computer that runs your website, or the software won't start. I chose this so that an update can't overwrite a library's details, and so that Millbrook can never show yours by mistake.

This plan doesn't get Millbrook running yet. Setting up its computer needs a second delivery plan, which is best written once these jobs are done.
