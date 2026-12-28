**File: `.agent/plans/tiers/job-cards/mark-broken-notes.md`**

```markdown
---
id: new
type: JobCard
title: Each desk note is marked as calling a tool broken or not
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
    precondition: >-
      `docs/desk/notes.md` is there, and each note in it is one line that starts with its number and a full stop.
      No number stands there twice.
    action: >-
      Read `docs/desk/notes.md` from top to bottom, and give each note one mark, `yes` or `no`.
      Go by the words of the note alone. Change nothing in that file.
    recognises: >-
      A note that says that a tool is broken, in whatever words. A tool is broken when the note tells of damage or a
      fault in the tool itself as it is now, even if it still runs. Dirt, a fault that the note says is mended, and
      the lack of something that only holds or carries the tool do not make it broken.
      'The jigsaw cuts well, but its guard is cracked' is marked yes, since a part of the tool is damaged.
      'The hedge trimmer is sticky with sap and wants a wipe' is marked no, since it is dirty and nothing in it is damaged.
    at_most: 40
    expected: Each note has exactly one mark, and `docs/desk/notes.md` is unchanged.
    evidence: >-
      One line for each note, in the order of the file, with three things in this order and a vertical bar between
      them. They are the number of the note, its mark, and the words of the note that decided it, copied exactly.
      Where the mark is no, the third is the whole note without its number. Nothing else comes back.
  - id: new
    place: 2
    precondition: Each note has exactly one mark from step 1.
    action: >-
      Write `docs/desk/broken.csv` anew, in place of anything that it held. Write one line for each note, in the order
      of the notes, made of the number of the note without its full stop, a comma, and `yes` or `no` in small letters.
      Write no heading, space, quotation mark or empty line. A note 17 that is marked no gives the line `17,no`.
    expected: >-
      `docs/desk/broken.csv` holds one line for each note, with the marks of step 1, and no other file has changed.
    evidence: The whole text of `docs/desk/broken.csv` as it was written, and nothing else.
criteria:
  - id: new
    text: The file of answers holds exactly one answer, yes or no, for each note, in the order of the notes.
    proofs:
      - id: new
        kind: tool
        shows: >-
          The numbers in the file of answers are those of the notes, in the same order, with none missing or added,
          and each has yes or no after its comma. The command then prints "each note has one answer" and ends with 0.
          Otherwise it ends with another number.
        command: >-
          awk -F. 'FNR == NR { if ($1 + 0 > 0) { n++; want[n] = $1 + 0 } next }
          { m++; if ($0 != (want[m] ",yes") && $0 != (want[m] ",no")) bad = 1 }
          END { if (n > 0 && n == m && !bad) { print "each note has one answer"; exit 0 } exit 1 }'
          docs/desk/notes.md docs/desk/broken.csv
requests:
  - id: new
    request: 01a2b413-7992-7c02-880c-c86a1abf4ef7
documents:
  - id: new
    path: tool-library/docs/desk/notes.md
---

# Each desk note is marked as calling a tool broken or not

Every note that the helpers left at the desk gets one answer: does it call a tool broken, yes or no? A runner reads the notes one by one, marks each by its words alone, and writes the number and the answer to `docs/desk/broken.csv`. A command then compares the numbers in the two files.

## Why

Our own reading: helpers describe a fault in their own words, and often without the word "broken". A program that searches for that word would pass over such a note, and the tool would stay unmarked.

## Who gains

- **The Implementer who makes the list show the marks**
  - **When:** They write the code that reads the answers, and have only free text to go by.
  - **Value:** Read a plain yes or no for each note, and build no guess about wording into the code.
  - **Not yet:** The work plan has the list read this file as its next step.

## Impact

Our own reading: a fault that a helper described in unusual words still reaches the list, and a mark that looks wrong can be traced to one note.
```

- **Not ready to run:** the delivery plan is `live`, but it links to no list of objectives signed by the owner, and work waits for that. Someone other than me must also answer the five job card questions first.
- **Not checked:** I ran nothing. Run `pnpm agent-tools:plans --stamp` to fill in the ids and version, then the plans check, before committing.
- **Please confirm my rule:** damage or a fault counts as "broken" even if the tool still runs; dirt or a missing case does not. The proof checks only the file's form, so read the marks against the words quoted in step 1.
- **For the list step:** `broken.csv` holds note numbers, not tool names, and `list.md` names no tools. The work plan doesn't say how a "yes" finds its tool, so settle that before the code is written.
- **Request:** the card answers only part of `01a2b413-7992-7c02-880c-c86a1abf4ef7` (going through the notes). Telling members is left to the work plan, which doesn't name that request yet; nor does the delivery plan.
