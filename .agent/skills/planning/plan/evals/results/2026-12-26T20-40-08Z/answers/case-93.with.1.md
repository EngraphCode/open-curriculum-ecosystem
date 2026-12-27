```markdown
---
id: new
type: JobCard
title: Say which of the helpers' notes call a tool broken
version: new
serves:
  id: new
  plan: 01a2b413-7992-76a6-820a-e1f906723849
estimate_minutes: 1
writes:
  - tool-library/docs/desk/broken.csv
steps:
  - id: new
    place: 1
    precondition: The file `docs/desk/notes.md` holds six notes, numbered 1 to 6 in order.
    action: Read each note in `docs/desk/notes.md`, in order, and give it one mark, `yes` or `no`. Go by the words of the note alone.
    recognises: "A note that says a tool is broken, in whatever words. A tool is broken when a part of it is damaged or gone, or when it works wrongly or is not safe to use, even if it still runs. Example of `yes`: `The handle of the spade is split, but it still digs.` A note is `no` when it tells only of a loan, a return, a request, cleaning, or a missing case or bag, or of damage that has been mended. Example of `no`: `The rake came back without its bag.`"
    at_most: 6
    expected: Each of the six notes has exactly one mark, `yes` or `no`.
    evidence: The six numbers in order, each with its mark.
  - id: new
    place: 2
    precondition: Each of the six notes has exactly one mark from step 1.
    action: "Write `docs/desk/broken.csv` whole, in place of anything in it. It has six lines, one for each note, in the order 1 to 6. Each line is the number of the note, a comma, then `yes` or `no` in small letters, such as `9,yes`. Leave out any heading, space, quotation mark, empty line, word of the note and reason. End the last line with a line break."
    expected: The file `docs/desk/broken.csv` holds the six lines and nothing else.
    evidence: The whole text of `docs/desk/broken.csv`.
criteria:
  - id: new
    text: The file `docs/desk/broken.csv` gives each of the six notes one answer, `yes` or `no`, in the order of the notes.
    proofs:
      - id: new
        kind: tool
        shows: The numbers 1, 2, 3, 4, 5 and 6, in that order, each on a line of its own, and nothing else.
        command: cut -d , -f 1 docs/desk/broken.csv
      - id: new
        kind: tool
        shows: The number 6, since each of the six lines is a number from 1 to 6, a comma, and `yes` or `no`.
        command: grep -c -x -F -e 1,yes -e 1,no -e 2,yes -e 2,no -e 3,yes -e 3,no -e 4,yes -e 4,no -e 5,yes -e 5,no -e 6,yes -e 6,no docs/desk/broken.csv
documents:
  - id: new
    path: tool-library/docs/desk/notes.md
---

# Say which of the helpers' notes call a tool broken

Each of the six notes that the helpers left at the desk gets an answer, `yes` or `no`, to one question: does it say that a tool is broken? Members now carry broken tools home, and the list on the website can mark those tools only once the answers are in a file that it can read. One runner reads the notes in order, marks each by one rule, and writes the answers to `docs/desk/broken.csv`, one line for each note.

## Who gains

- The Implementer of the work plan, who can make the list read the answers from one file.
- Members, who can then see in the list which tools are broken before they borrow one.
```

- Save it as `.agent/plans/tiers/job-cards/mark-broken-notes.md`, then run `pnpm agent-tools:plans --stamp`, stage it, and run `pnpm agent-tools:plans`. I have run neither the check nor the proofs.
- I set the rule for borderline notes: damaged or unsafe counts as broken even if the tool still runs (note 5, the sander's bare cable); a missing case does not (note 6).
- The proofs check only the form of the file, not whether each mark is right, so compare the six answers with the notes. Before the first run, somebody else must also answer the skill's five questions about the card.
- It is fixed at the six notes there now. If one is added, the run stops and a new card is needed.
- For the next step of the work plan: `broken.csv` holds only note numbers, so `fit.ts` still needs a way to get from a note to its tool, and the work plan does not say how. Settle that before the list is built.
