The file is `.agent/plans/tiers/job-cards/mark-broken-notes.md`:

```markdown
---
id: new
type: JobCard
title: Each desk note is marked as calling a tool broken or not
version:
serves:
  id: new
  plan: 01a2b413-7992-76a6-820a-e1f906723849
estimate_minutes: 1
writes:
  - tool-library/docs/desk/broken.csv
steps:
  - id: new
    place: 1
    precondition: The file docs/desk/notes.md holds exactly six notes, numbered 1 to 6. If it does not, stop and report what it holds.
    action: >-
      Read docs/desk/notes.md. Give each note one mark, in the order of the notes.
      The mark is yes if the note says that something is wrong with the tool itself, and otherwise no.
      A fault or damage counts even where the tool still works.
      A case, box or cover that a tool is kept in is not the tool itself.
      Go only by what the note says, and guess nothing that it leaves out.
      Made-up example of yes, "The heat gun still blows, but its handle is cracked."
      Made-up example of no, "The wheelbarrow came back a day late."
    recognises: A note that says that something is wrong with the tool itself, in whatever words.
    at_most: 6
    expected: Each of the six notes has exactly one mark, yes or no.
    evidence: Six lines in the order of the notes, each with the number of the note, its mark, and the words of the note that decided it.
  - id: new
    place: 2
    precondition: Step 1 has left one mark for each of the six notes.
    action: >-
      Write docs/desk/broken.csv whole, in place of anything that it held.
      It has six lines, one for each note, in the order 1 to 6.
      Each line is the number of the note, a comma, and yes or no in lower case, such as 12,yes for a note 12.
      Each line, the last one too, ends with a line break.
      Leave out any heading, space, quotation mark, empty line, name of a tool or reason.
    expected: The file docs/desk/broken.csv holds the six marks of step 1 and nothing else.
    evidence: The whole text of docs/desk/broken.csv.
criteria:
  - id: new
    text: The file docs/desk/broken.csv holds one answer, yes or no, for each of the six notes, in their order.
    proofs:
      - id: new
        kind: tool
        shows: The command prints "six answers, in form" and ends with exit code 0. For any other content it prints "wrong form" and ends with 1.
        command: node -e 'const ok = /^1,(yes|no)\n2,(yes|no)\n3,(yes|no)\n4,(yes|no)\n5,(yes|no)\n6,(yes|no)\n$/.test(require("node:fs").readFileSync(process.argv[1], "utf8")); console.log(ok ? "six answers, in form" : "wrong form"); process.exit(ok ? 0 : 1)' docs/desk/broken.csv
requests:
  - id: new
    request: 01a2b413-7992-7c02-880c-c86a1abf4ef7
documents:
  - id: new
    path: tool-library/docs/desk/notes.md
---

# Each desk note is marked as calling a tool broken or not

Each of the six notes that the helpers left at the desk gets one answer: does it say that something is wrong with the tool itself? An agent reads the notes one by one, and puts the answers in a small file, one line for each note.

## Why

The helpers write in their own words, and seldom use the word "broken". A program that searched for that word would miss faults that any reader sees.

## Who gains

- **The Implementer who makes the list show the marks**
  - **When:** They build the marks, and the faults are known only from free text.
  - **Value:** Have the code read a plain yes or no for each note.
  - **Not yet:** The work plan has the list read this file as its next part.

## Impact

What the helpers know about a faulty tool reaches the members, and does not stay at the desk.
```

1. **Not run or checked:** stamp the card (ids and `version`), stage it, and run the plans command. Before its first run, somebody who did not write it must answer the five questions for a job card.
2. **My reading of "broken":** any fault in the tool itself counts, even if it still works (note 5, the bare cable); a missing case does not (note 6). If you mean otherwise, replace the card.
3. **Limit of the proof:** it checks only the file's form, so read the six marks against the notes. The file has note numbers and no tool names, so the list still needs a way to match notes to tools; the work plan does not give one.
4. **Requests:** the card answers the part of `01a2b413-7992-7c02-880c-c86a1abf4ef7` about going through the notes; showing members the result is left to the work plan, which does not name that request, nor do its delivery and strategic plans.
5. **Check before starting:** the strategic plan's `agreed` names version `…77a8-8b76…`, but its text is now `…7a1e-839c…`. If more than `state` or `requests` changed, the owner must agree again.
