Save the four files below and an Implementer can start tomorrow, but only on the first job. The code isn't in the copy I can read, so I can't yet say how the settings file should work. The first job lists every place where your four details stand and how the code reads settings today. The Coordinator then decides the file's place and format, and writes the next jobs.

**What I based this on**
- **The initiative:** your answer of 13 November gives this work an initiative of its own if the meeting agreed. You now say that it did, so I marked the initiative as agreed and put it second in priority.
- **The size:** I count six jobs, as you guessed. The five after the first are lines in the delivery plan until the list exists. The eight minutes for the first job are your figure, as I have no measured time for similar work.
- **The bet:** I limited it to one delivery plan, the size you described. This limit can't be raised later, so tell me before you save if you want room for more.
- **Closing days:** I counted 24 December to 2 January as part of the opening hours, because Millbrook's closing days may differ.

**Before the Implementer starts**
- I haven't run any check on these files. If you have the plans command, run it after staging them and before you commit.
- When the job starts, the Coordinator changes `state: written` to `state: live` in the delivery plan.
- Your first initiative has no job ready, because its delivery plan is only named. So this work will start before it, although it comes second.

**One question, which doesn't hold up tomorrow's job:** should other details that are only yours, such as the website's address, an email address or a logo, go into the file too? The meeting's list doesn't name them. The first job lists any it finds separately, so you can decide then.

### `.agent/plans/tiers/initiatives/other-libraries.md`

```markdown
---
id: 5f0c7e92-3b6d-4a18-9c47-e2d81ab4706f
type: Initiative
title: Other libraries lend their tools with our software
state: active
priority: 2
reviews:
  - perspective: Does another library lend with our software, without our help from day to day?
    reviewer: Reviewer
    moment: each spring
agreed:
  at: 2026-11-19T09:05:00Z
  where: docs/answers/2026-11.md, under 13 November, a yes on condition that the meeting agreed on Tuesday 17 November; the owner's message at the time above says that it did
---

# Other libraries lend their tools with our software

Other tool libraries will be able to lend their tools with the software that we wrote for ours. The library in Millbrook has asked for it, and today the software can only speak for us. Each library will run its own copy, on its own computer and for its own members.

## The change wanted

A library that is not ours lends with our software, under its own name, and does not have to change the code.

## For whom

The people who run other tool libraries, those in Millbrook first, and the members of those libraries.

## How it would be seen

Members in Millbrook borrow and bring back tools with the software, and see only their own library's details in it.
```

### `.agent/plans/tiers/strategic-plans/one-file-each.md`

```markdown
---
id: c83e51a7-f924-4d0b-8e6a-17b95c3fd240
type: StrategicPlan
title: Each library makes the software its own by filling in one file
state: active
place: 1
appetite: 1
serves: 5f0c7e92-3b6d-4a18-9c47-e2d81ab4706f
criteria:
  - id: "#c1"
    text: The library in Millbrook lends tools to its own members with our software, and has changed nothing in it but the one file.
    accepted: false
    proofs:
      - kind: measurement
        shows: a comparison of Millbrook's copy with ours, in which only the one file differs, and a count of Millbrook's loans that is above zero
reviews:
  - perspective: Was one file enough for another library to run the software?
    reviewer: Reviewer
    moment: after the delivery plan
---

# Each library makes the software its own by filling in one file

A library will make our software its own by filling in one file with its name, address, opening hours and colours. Today ours are written into the code, so another library would have to change the code, and could show its members our details by mistake. We will take the four out of the code and have the software read them from the file.

## Outcome

Millbrook lends to its own members with our software, and the one file is all that it had to change.

## Not done

- **One copy that serves several libraries.** The meeting agreed that Millbrook runs the software for itself, on its own computer.
- **Setting up Millbrook's computer.** Millbrook runs the software for itself.

## Who gains

- **Those who run the library in Millbrook** can use the software without changing code.
- **Members in Millbrook** see their own library's name, address, hours and colours.
- **We** can change our own details in one place.

## When it stops

It ends if Millbrook no longer wants the software, or if the four details cannot be taken out within one delivery plan. The owner then decides whether it is still worth it.

## Settled here

- **The appetite is one delivery plan,** because the owner judges the work to be five or six jobs of about eight minutes.
```

### `.agent/plans/tiers/delivery-plans/one-file-each-1.md`

```markdown
---
id: 2a94d6f8-61c3-4b7e-a5d0-93fe7812bc4a
type: DeliveryPlan
title: Our name, address, opening hours and colours move from the code into one file
state: written
place: 1
serves: c83e51a7-f924-4d0b-8e6a-17b95c3fd240
kind: new work
criteria:
  - id: "#c1"
    text: Our name, address, opening hours and colours stand in one file, and nowhere in the code.
    proofs:
      - kind: measurement
        shows: the searches recorded in docs/our-own-details.md, run again, find our details in the one file and in no code
  - id: "#c2"
    text: Our own members see the same name, address, opening hours and colours as before.
    proofs:
      - kind: measurement
        shows: each value in docs/our-own-details.md, set against what the software shows after the change, is the same
  - id: "#c3"
    text: With another library's details in the file, and no code changed, the software shows and uses those details and none of ours.
    proofs:
      - kind: test
        shows: with the file of a made-up library, its four details appear and are used for due dates, and none of ours appears
advances:
  - "c83e51a7-f924-4d0b-8e6a-17b95c3fd240#c1"
reviews:
  - perspective: Could a library fill in the file and run the software without asking us?
    reviewer: Reviewer who built none of it
    moment: before the delivery plan ends
work_plan_reviews:
  - perspective: Are the work plan's criteria met, and is nothing changed outside its writes?
    reviewer: Reviewer who did not do the work
    moment: when the work plan's own proofs pass
briefed_by: Coordinator
checkpoints:
  - first work plan
  - tripwire
  - pull request
stages:
  - [e719b3c5-08da-4f62-b1e8-4c6d20a79f35]
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: plain
    work_plans:
      - e719b3c5-08da-4f62-b1e8-4c6d20a79f35
edges: []
---

# Our name, address, opening hours and colours move from the code into one file

The software will read the library's name, address, opening hours and colours from one file that each library fills in. Today ours are written into the code, so the library in Millbrook cannot run the software as its own. First we list every place where the four stand, then we settle what the file looks like, and then we move them, one kind at a time.

## Intent

Takes on the four details that the meeting named, wherever the code shows them or reckons with them. Leaves the setting up of Millbrook's computer to Millbrook.

## Who gains

- **Those who run the library in Millbrook** can put their own details into one file and run the software.
- **We** can change our hours or colours without touching the code.
- **Implementers** find the four details in one place.

## Riskiest assumption

That the four details stand in few and plain places, so that each kind can be moved in one short job. Work plan 1 tests this: it lists every place, and what uses it.

## When it stops

- Work plan 1 shows that the move needs more than twelve work plans.
- The work passes 96 minutes, twice the owner's guide of six jobs of eight minutes.
- Millbrook no longer wants the software.

## Settled here

- **The list comes before the design.** This plan was written without sight of the code. Where the file stands, its format, how the code reads it and what happens when a value is missing all depend on what the code does today.
- **The Coordinator settles those four points here** after work plan 1 has ended, and before a second work plan has a file. No Implementer chooses them.
- **No detail of ours stays in the code to fall back on.** Otherwise Millbrook's members could be sent to our door.
- **The days on which we are closed count as opening hours.** We close from 24 December to 2 January and nothing is due on those days (docs/answers/2026-11.md, 10 November). Another library may close on others.
- **"Our address" is taken as the street address.** The website's address is listed among the other details.

These jobs have no file yet. Each waits for the four points above:

1. The file and the code that reads it, with our name as the first value moved.
2. The address, which also waits for job 1.
3. The opening hours and closing days, with the due dates that rest on them, which also wait for job 1.
4. The colours, which also wait for job 1.
5. The test with a made-up library's file, and a short guide to filling it in, which wait for jobs 1 to 4.

Open, for the owner: should other details that are only ours, such as the website's address, an email address or a logo, go into the file too? Work plan 1 lists those that it finds. Only a job that would move them waits for the answer.
```

### `.agent/plans/tiers/work-plans/one-file-each-1-01.md`

```markdown
---
id: e719b3c5-08da-4f62-b1e8-4c6d20a79f35
type: WorkPlan
title: List every place where our name, address, opening hours and colours stand in the code
number: 1
serves: 2a94d6f8-61c3-4b7e-a5d0-93fe7812bc4a
criteria:
  - id: "#c1"
    text: Every place in the searched files where one of the four details stands is in the list.
    proofs:
      - kind: measurement
        shows: the recorded searches, run again, give no hit that is neither in the list nor left out with a reason
      - kind: reading
        shows: five source files that show or use such details, chosen by the reader without looking at the list, hold none that the list lacks
        reader: Reviewer who did not do the work
  - id: "#c2"
    text: The list says how the code reads its settings today, well enough to settle where the new file stands, its format and how it is read.
    proofs:
      - kind: reading
        shows: the reader can settle those points from the list, without searching the code again
        reader: Coordinator
edges: []
writes:
  - repository: tool-library
    path: docs/our-own-details.md
estimate_minutes: 8
---

# List every place where our name, address, opening hours and colours stand in the code

One page will list every place in the code that holds our library's name, address, opening hours or colours. The library in Millbrook is to run the software with its own details, and a place that is missed would show its members ours. You will search the files, write down each place and what uses it, and change no code.

## Job

Write `docs/our-own-details.md` with these five headings:

1. **Values.** Our name, street address, opening hours, closing days and colours, each in every spelling found.
2. **Places.** A table with a row for each place: path and line; name, address, hours or colour; the value as written; what uses it (shown on a page, sent in a message, used to reckon a date, or a test).
3. **Other details that are only ours.** The same table for the website's address, email addresses, telephone numbers, logos and the like. An image that shows our name goes here.
4. **How settings are read today.** The code's language; each settings file or environment variable that it reads, and the path of the code that reads it; how colours reach the pages; the commands that start the software and run its tests. Where there is none, say so.
5. **Searches.** Each search as it was run, its number of hits, and each hit left out, with the reason. Hits left out for one reason may share a line.

Search for parts of each value as well as the whole: single words of the name, the street, names and short forms of days, times, months, and colours as hex, `rgb`, `hsl` and names. Follow each named constant to the places that use it.

## Inputs

- Every file that git tracks, except those under `docs/` and `.agent/`. The code is under `src/`.
- The website, https://tools.example.org, for the values as members see them.
- `docs/answers/2026-11.md`, 10 November: we close from 24 December to 2 January, and nothing is due on those days.
- Copy no password, key or member's data into the page. For a secret setting, give its name only.

## Proof first

Before you search the code, fill in **Values** from the website. The search must then find where each of these comes from. A value with no place found means that the search is not finished.

## Who gains

- **The Coordinator** can settle the design of the file and write the next jobs.
- **The Implementers of those jobs** know each place to change.

## When it stops

If the list is not complete after ten minutes, finish the search in hand, write down what is not yet searched, and tell the Coordinator, who decides how to go on. If the website cannot be reached, take the values from the code of its pages and say so in the list.
```
