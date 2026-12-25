I've set up four files: the initiative you named on 13 November, a strategic plan, its delivery plan and the first job. **The Implementer can start tomorrow if you agree the strategic plan first.** The initiative already has your yes; the strategic plan is new and needs its own.

**What I need from you: do you agree to `millbrook-runs-it.md` as it stands?** It has two points to weigh:
- **It allows one delivery plan**, because you expect five or six jobs. That number cannot be raised later.
- **It succeeds only when Millbrook has lent a tool** to one of its own members with our software, not merely when our details are out of the code.

If you agree:
1. Add your answer to `docs/answers/2026-11.md`, under 19 November.
2. In `millbrook-runs-it.md`, add these lines just above the second `---`, with the time of your answer:
   ```yaml
   agreed:
     at: <time of your answer, such as 2026-11-19T10:00:00Z>
     where: docs/answers/2026-11.md, 19 November
   ```
3. In `millbrook-runs-it-1.md`, change `state: written` to `state: live`.

**Only the first job has a file.** The code is not in the copy I can read, so I can't say where our details stand or confirm your five or six jobs of eight minutes. The first job lists every place. The Coordinator then settles the form of the file, and the other five jobs, already named in the delivery plan, are written from that list.

I made two choices you may want to change:
- "Opening hours" includes the days we close between the years, and "address" includes the web address.
- If a library leaves something out of its file, the software says what is missing and never shows our details instead.

"After the one that we have" became priority 2, so the present initiative is chosen first. It has no job ready now, so it does not hold this one up.

No reviewer has read these plans, and the plans check has not been run on them. If your full repository has that check, run it before you commit.

**`.agent/plans/tiers/initiatives/other-libraries.md`**

```markdown
---
id: 3f7c2a94-5be1-4d06-9c38-a1e84b70d52f
type: Initiative
title: Other libraries lend their tools with our software
state: active
priority: 2
reviews:
  - perspective: Do other libraries lend their tools with our software?
    reviewer: Reviewer
    moment: each spring
agreed:
  at: 2026-11-19T09:05:00Z
  where: docs/answers/2026-11.md, 13 November, on condition that the meeting agreed; the owner said on 19 November, at the time above, that it had
---

# Other libraries lend their tools with our software

Other tool libraries will be able to lend their tools with the software that we made for ours. Neighbours elsewhere need the right tool on the day as much as ours do, and their library need not make its own software for that. The library in Millbrook asked first, and the meeting of 17 November 2026 agreed that it may.

## The change wanted

A library that is not ours runs our software for itself, on its own computer and for its own members. It appears there under its own name, and not under ours.

## For whom

The people who run the library in Millbrook, and its members.

## How it would be seen

Members of the library in Millbrook borrow tools and bring them back, and our software keeps the record.
```

**`.agent/plans/tiers/strategic-plans/millbrook-runs-it.md`**

```markdown
---
id: b86d10e7-24fa-4c93-8e5b-67d2f90c3a18
type: StrategicPlan
title: Millbrook runs our software as its own
state: active
place: 1
appetite: 1
serves: 3f7c2a94-5be1-4d06-9c38-a1e84b70d52f
criteria:
  - id: "#c1"
    text: The library in Millbrook lends tools to its own members with our software, on its own computer, and has changed nothing in it but the one file that each library fills in.
    accepted: false
    proofs:
      - kind: measurement
        shows: Millbrook reports its first loan to a member, and a list of the files that it changed, which holds that one file alone
reviews:
  - perspective: Can Millbrook run the software without changing the code, and is the bet still a good one?
    reviewer: Reviewer
    moment: after the delivery plan
---

# Millbrook runs our software as its own

The library in Millbrook will run our software for its own members, under its own name. Today the code holds our name, our address, our opening hours and our colours, so its members would be shown ours. These will come out of the code and into one file that each library fills in.

## Outcome

Millbrook lends its tools with our software and has had to change nothing in the code. The bet is that these four things are all that ties the software to our library.

## Not done

- We do not run the software for Millbrook. The meeting agreed that Millbrook runs it for itself.
- One copy of the software does not serve two libraries. Each library has its own computer and its own members.
- Nothing else is made to differ between libraries, since only these four things were asked for.

## Who gains

- The people who run the library in Millbrook can put the software to use by filling in one file.
- Members of that library see its own name, address, hours and colours.
- Whoever looks after our software changes one of our four things in one place.

## When it stops

It ends if Millbrook no longer wants the software, or if the first job shows that the four things cannot be taken out within one delivery plan. The owner then decides.
```

**`.agent/plans/tiers/delivery-plans/millbrook-runs-it-1.md`**

```markdown
---
id: 5a91ce3d-f076-4b28-a7d4-0c3e8b61f295
type: DeliveryPlan
title: What is particular to a library stands in one file
state: written
place: 1
serves: b86d10e7-24fa-4c93-8e5b-67d2f90c3a18
kind: new work
criteria:
  - id: "#c1"
    text: Our name, address, opening hours and colours stand in one file, and nowhere else in the code.
    proofs:
      - kind: measurement
        shows: the searches written down in docs/library-facts.md, run again, find none of the four outside that file
  - id: "#c2"
    text: With another library's four things in the file, the software shows those and none of ours.
    proofs:
      - kind: test
        shows: with the four things of a made-up library in the file, each place listed in docs/library-facts.md that a member can see shows the made-up ones
  - id: "#c3"
    text: With our own four things in the file, our members see what they saw before.
    proofs:
      - kind: test
        shows: the words and colours of each page are the same as those recorded before the code was changed
  - id: "#c4"
    text: When one of the four is left out of the file, the software says which is missing and shows nothing of ours in its place.
    proofs:
      - kind: test
        shows: with each of the four left out in turn, the software names the missing one, and none of our values appears
advances:
  - "b86d10e7-24fa-4c93-8e5b-67d2f90c3a18#c1"
reviews:
  - perspective: Could a library that is not ours use this by filling in the one file alone?
    reviewer: Reviewer
    moment: when the last work plan has ended
work_plan_reviews:
  - perspective: Are the criteria met, and was nothing changed that the work plan does not name?
    reviewer: Reviewer
    moment: when the work plan's own proofs pass
briefed_by: Coordinator
checkpoints:
  - first work plan
  - pull request
stages:
  - [e204b7f8-9d13-4a6c-b05e-82f6c71da943]
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: plain
    work_plans:
      - e204b7f8-9d13-4a6c-b05e-82f6c71da943
edges: []
---

# What is particular to a library stands in one file

Our name, address, opening hours and colours will move out of the code and into one file that each library fills in. Until then, any other library that ran the software would show our details to its members. The first job lists every place where the four stand. The jobs that move them are written from that list.

## Intent

Takes on the four things, wherever they stand under `src/`. Leaves the installing to Millbrook, which runs the software for itself.

## Who gains

- A library that is not ours can show its own four things without touching the code.
- Our members notice no change.
- Whoever looks after the software changes our hours or colours in one place.

## Riskiest assumption

That the four things stand in few enough places, and plainly enough, to be moved in five or six short jobs. This was planned without sight of the code. Work plan 01 tests it.

## When it stops

If the list shows more work than twelve work plans can hold, or something other than the four that ties the software to our library, the work stops until the owner has decided.

## Settled here

- **Opening hours include the days on which we close.** We close from 24 December to 2 January, and nothing is due on those days (`docs/answers/2026-11.md`, 10 November). Another library may close on other days.
- **Address means the street address and the web address.** Members of another library would be led astray by either of ours.
- **No value of ours stands in for one that is missing.** Otherwise a library that forgot one would send its members to us.
- **Open, for the Coordinator:** what form the file has, where it stands, and how the pages, the reckoning of due days and the colours read it. If the software already reads a settings file, that is the first choice, so that there are not two. The answer is written here once work plan 01 has ended, and before any job below gets a file.

These jobs have no file yet. Each waits for the list from work plan 01 and for the answer above:

1. Record the words and colours of each page as they are now, then make the file, with our four things in it, and the part that reads it and names what is missing.
2. Take the name and the address from the file.
3. Take the opening hours and the closed days from the file, for what members read and for the days on which tools are due.
4. Take the colours from the file.
5. Test the whole with the four things of a made-up library.

With work plan 01 that makes six, as the owner expects. Eight minutes for each is the owner's figure. There is no like work to set it against, so each is estimated from the list.

The plan `before-they-come-1` will also change the website. When either it or a job above gets a work plan that changes the same files, that work plan names the other in an edge of `kind: conflict`.
```

**`.agent/plans/tiers/work-plans/millbrook-runs-it-1-01.md`**

```markdown
---
id: e204b7f8-9d13-4a6c-b05e-82f6c71da943
type: WorkPlan
title: List every place where the code holds our name, address, hours or colours
number: 1
serves: 5a91ce3d-f076-4b28-a7d4-0c3e8b61f295
criteria:
  - id: "#c1"
    text: Each of the four things that a visitor can see on the website is traced to its place in the code.
    proofs:
      - kind: measurement
        shows: set against the table, no entry in the list made from the website is without a row
  - id: "#c2"
    text: The table is complete and true to the code.
    proofs:
      - kind: measurement
        shows: the searches written on the page, run again, find no place that has no row, and the text in each row stands at its path and line
  - id: "#c3"
    text: The page says which settings files the software already reads.
    proofs:
      - kind: measurement
        shows: the path of each such file and of the code that reads it, or the searches that found none
edges: []
writes:
  - repository: tool-library
    path: docs/library-facts.md
estimate_minutes: 8
---

# List every place where the code holds our name, address, hours or colours

A new page, `docs/library-facts.md`, will list every place in the code that holds our name, address, opening hours or colours. The jobs that move these into one file are written from the list, so a place that it misses would show our details to Millbrook's members. The list is made by looking at the website first, and then searching `src/` for what was seen there.

## Job

1. Make the list under "Proof first".
2. Search all of `src/`, tests included, for each value on that list, and for its other forms: a short name, a part of the address, a time written as a number, a colour written in another way.
3. Search also for the closed days, 24 December to 2 January, and for the code that keeps tools from being due on them.
4. Look at the pictures under `src/` for our name or colours.
5. In `docs/library-facts.md`, write a table with one row for each place: path, line, which of the four, the exact text, and where a member sees it, or "not seen". A picture has no line.
6. Under the table, write each search as it was run, the number of rows for each of the four, and the number of different colours.
7. Under that, write the path of each settings file that the software already reads, and of the code that reads it. If there is none, say so, with the searches.

Change nothing under `src/`.

## Inputs

- `src/`, in the full repository. The copy in which this was planned does not hold it.
- The website, https://tools.example.org, to be read only.
- `docs/answers/2026-11.md`, 10 November: we close from 24 December to 2 January, and nothing is due on those days.
- What counts as address and as opening hours: "Settled here" in `.agent/plans/tiers/delivery-plans/millbrook-runs-it-1.md`.

## Proof first

Before any search of the code, go through the pages of the website that can be seen without signing in. In `docs/library-facts.md`, list each of the four things seen, with the page it is on. The finished table is set against this list.

## Who gains

- The Coordinator can settle the form of the file, and write the other jobs with nothing left to guess.
- The Implementers of those jobs know each place that they must change.

## When it stops

If `src/` cannot be read, it stops at once and the Coordinator is told. If ten minutes pass, finish the search in hand, write on the page which searches are still to be made, and tell the Coordinator, who decides how to go on.
```
