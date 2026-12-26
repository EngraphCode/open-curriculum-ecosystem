**File:** `.agent/plans/tiers/job-cards/mark-broken-notes.md`

```markdown
---
id: new
type: JobCard
title: Say which notes call a tool broken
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
    precondition: The file docs/desk/notes.md holds exactly six notes, numbered 1 to 6.
    action: Read docs/desk/notes.md. Go through the notes in the order of their numbers, and give each one the answer yes or no. Judge by the words of the note alone.
    recognises: "A note that says the tool itself is damaged or works wrongly, in whatever words, even where the tool still runs. That is yes, and every other note is no. Made-up example of yes: 'The heat gun still blows, but its switch sticks.' Made-up example of no: 'The paint sprayer came back without its box.'"
    at_most: 6
    expected: Each of the six notes has one answer, yes or no.
    evidence: Six lines in the order of the notes, each with the number of the note, a comma and the answer, and nothing else.
  - id: new
    place: 2
    precondition: Each of the six notes has one answer, yes or no.
    action: Write the six lines from step 1 to docs/desk/broken.csv, in place of anything that is there. Each line is the number of the note, a comma, and yes or no in small letters, such as 9,no. Put no heading, space, quote mark or empty line in the file, and end each line, the last one too, with a line break.
    expected: The file docs/desk/broken.csv holds the six lines from step 1 and nothing else.
    evidence: The whole text of docs/desk/broken.csv.
criteria:
  - id: new
    text: The file docs/desk/broken.csv has one line for each of the six notes, in order, with its number and then yes or no.
    proofs:
      - id: new
        kind: tool
        shows: The command prints "six lines in form". It fails where a line is missing, added, out of order or in another form.
        command: node -e 'const a = require("fs").readFileSync("docs/desk/broken.csv", "utf8").split("\n"); require("assert").ok(a.length === 7 && a[6] === "" && a.slice(0, 6).every((l, i) => l === (i + 1) + ",yes" || l === (i + 1) + ",no")); console.log("six lines in form")'
requests:
  - id: new
    request: 01a2b413-7992-7c02-880c-c86a1abf4ef7
documents:
  - id: new
    path: tool-library/docs/desk/notes.md
---

# Say which notes call a tool broken

Each of the six notes that the helpers left at the desk gets a yes or a no: does it call a tool broken? Members now carry broken tools home, and the list cannot warn them until somebody has read the notes for what they mean. The runner reads each note, judges it by one rule, and writes the six answers to a small file, one line a note. The work plan that this card serves then has the list read that file.

## Who gains

The Implementer of the work plan, who can build the marks in the list from settled answers. Through that, members, who can see which tools are broken before they borrow one.
```

1. Nothing has been run. Before the first run, stamp the card (`pnpm agent-tools:plans --stamp`), stage it and run the plans check. Somebody other than me must also answer the five job-card questions in the skill's `special-cases.md`.
2. **Please confirm my rule:** damage or a fault in the tool itself is "yes" even if it still runs, and a missing case is "no". This decides notes 5 (sander, bare cable) and 6 (spirit level).
3. The proof checks only the form of the file, not the judgement, so read the six answers against the notes. If a note is added, the card stops and needs replacing.
4. **Gap in the work plan:** `broken.csv` holds note numbers, not tool names, and the plan does not say how the list gets from a number to a tool. Settle that before `fit.ts` is built.
5. The card answers the "go through the notes" part of the owner's request `01a2b413-7992-7c02-880c-c86a1abf4ef7`. Keeping broken tools from going home is left to the rest of the work plan.
