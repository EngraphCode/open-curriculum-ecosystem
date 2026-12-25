I've written one delivery plan with six jobs. Save it as `.agent/plans/tiers/delivery-plans/one-file-for-each-library.md`:

```markdown
---
id: 3e7c1f52-8b4d-4c69-9a27-d15f60b8e943
type: DeliveryPlan
title: Each library fills in one file to make the software its own
state: active
place: 1
serves: db3bdf60-6486-4929-a5d1-0f871d50750f
---

# Each library fills in one file to make the software its own

Another library will be able to run our software under its own name, address, opening hours and colours by filling in one file. Today ours are written in the code. The library in Millbrook will be the first to do this, on its own computer and for its own members. The meeting of Tuesday 17 November 2026 agreed to it.

## Intent

Takes our name, address, opening hours and colours out of the code and into one settings file. Our own members see no change.

Leaves out:

- installing the software at Millbrook, or sending them a copy
- running two libraries from one installation
- new features, and any change to how the pages look or to the rules for loans

## What is settled

- **Two files, one form.** The repository holds an example file, filled in for an invented library. Each library copies it and fills in the copy. Git ignores the filled-in copy, so an update never overwrites it. Ours is such a copy too.
- **No silent use of our details.** If the file or a needed setting is missing, the software stops as it starts and says which setting is missing and in which file. It never falls back to our values.
- **Address** means the street address, the website address (https://tools.example.org) and any phone number or email address given for the library.
- **Opening hours** include the days we are closed. We close from 24 December to 2 January, and nothing is due on those days. That is our rule, not Millbrook's. If the code holds it, the dates move to the file, and a library may leave them empty. If the code does not hold it, do not add it here: tell the person who runs the software.
- **File format** is the Implementer's choice: one that the code's language or present libraries already read, and that allows comments, because people will fill it in by hand.

## Jobs

Job 1 comes first and job 2 second. Jobs 3, 4 and 5 can go in any order. Job 6 is last. Commit after each job, with the software working and its tests passing.

### 1. Find every place

Search the whole repository, not only `src/`, for our name, address, opening hours, closed days and colours. Look also in styles, images, messages to members, page titles and tests. Write the places under "What was found" below, with file and line.

Before changing any code, save a copy of each kind of page and message as the software makes it now, outside the repository. Use invented members. Jobs 2 to 5 are compared with these copies.

If something else is ours alone, such as a logo or a loan rule, write it in the list and ask the person who runs the software. Do not move it unasked.

Done when each of the four subjects has its places listed, or the words "none found".

### 2. Make the file, and move the name

Add the example file, the code that reads it, the check for missing settings and the Git ignore rule. Fill in our own copy. Then make every place that shows our name take it from the file.

Done when:

- the pages and messages match the saved copies
- a test shows that a missing file, and a missing name, each stop the software with a message that says what is missing

### 3. Move the address

Add the parts of the address to both files and to the check. Links that the software makes to itself use the website address from the file.

Done when the pages and messages match the saved copies, and no link is built from an address in the code.

### 4. Move the opening hours

Add the opening hours, and the closed days if the code holds them, to both files and to the check. Everything that calculates with them, such as due dates, must read the same settings as the pages that show them.

Done when the pages match the saved copies, and a test with different hours changes both what is shown and what is calculated. If nothing is calculated from them, the test covers only what is shown.

### 5. Move the colours

Add each colour to both files under a name that says what it is for, such as "buttons", not what it looks like. The styles take them from there.

Done when the pages look the same as the saved copies, and changing a colour in the file changes it everywhere it is used.

### 6. Try it as another library

Run the software with the example file and an empty set of members. Go through each kind of page and message. Make the tests use the invented library, not ours.

Explain each setting in a comment beside it in the example file. Add to `README.md` where to copy the file, and that it must be filled in before the software starts.

Done when:

- no page or message in the trial shows our name, address, hours or colours
- a search of the code and tests for our values finds none
- someone who did not write the example file can fill in a copy by its comments alone and start the software

## Before this goes live for us

Put our filled-in file on our own computer before the new code. Without it, our software will not start. Keep a copy of it with our other backups, since Git does not hold it.

## What was found

Job 1 fills this in.
```

**Before the Implementer starts**
- **They need the full repository.** The copy I can read has no code, so the plan names no code files. Job 1 finds the places instead.
- **I can't confirm the eight minutes a job.** That depends on how many places job 1 finds, so I left times out of the plan.

**Please check these choices**
- **Where it belongs:** your one strategic plan is about members knowing what is on the shelf, which this work doesn't serve. I linked it straight to the vision instead of inventing an initiative and a strategic plan nobody has agreed. Your other delivery plan hangs from a strategic plan, so if a tool checks these files, it may object to that link.
- **Closing between the years:** I counted your closure from 24 December to 2 January as part of the opening hours. Otherwise Millbrook could inherit your closed days and the due dates that go with them.
- **"Our address":** I took this to mean the street address, the website address, and any phone number or email.

**When it goes live:** your own computer needs your filled-in file before the new code, or your software won't start. This is deliberate, so that a library with an incomplete file never shows your details to its members.
