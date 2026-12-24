I'm keeping both criteria as they are, and the plan stays live. "Most tools" would loosen a criterion that members still ask about every week. The third job goes on, but matches by the maker's number instead of the name. I haven't run the plans check, because I can't run anything here.

## Files

No file is new or goes away. `one-library.md` and `one-library-2.md` stay as they are, so the card stays `named`.

### `.agent/plans/tiers/delivery-plans/one-library-1.md`

The front matter does not change. The paragraph under the title becomes:

```markdown
Members will see on one page which tools are on the shelf, in our library and in Millbrook's, before they walk there. They can see all of ours now, but only six in ten of Millbrook's. The page reads both lists, and will match the tools in them by the maker's number, since the two libraries often call the same tool by different names.
```

The text under `## Riskiest assumption` becomes:

```markdown
That the maker's number shows which tools in the two lists are the same. Nobody has tried it yet. The third work plan tests it, before it changes the page.
```

The text under `## When it stops` becomes:

```markdown
It was to end if members did not look at the page. 300 a week do, so it goes on until both criteria are met.
```

### `.agent/plans/tiers/work-plans/one-library-1-03.md`

In the front matter, these fields change. The criterion keeps its words and gains two proofs, because its one test passes even while tools are missing.

```yaml
criteria:
  - id: "#c1"
    text: Each tool of Millbrook's stands on the page, with whether it is on the shelf there now.
    proofs:
      - kind: test
        shows: a tool lent out in Millbrook is shown as out
      - kind: test
        shows: a tool with one maker's number and a different name in each list is shown once, with whether it is on the shelf in Millbrook
      - kind: measurement
        shows: the tools in Millbrook's list that are not on the page, counted, are none
```

```yaml
estimate_minutes: 8
```

```yaml
taken_at: 2026-11-19T09:05:00Z
```

The page below the title becomes:

```markdown
The page of the shelf will show every one of Millbrook's tools beside ours. It now shows six in ten, and members ask each week why the others are missing. The page will match the tools in the two lists by the maker's number, which both hold, and will show a tool that has no match on a line of its own.

## Job

1. Add no more pairs of names.
2. Count how many of Millbrook's tools have a maker's number that stands once in each list. Give the Coordinator the count, and go on.
3. Match those tools by the number.
4. For the rest, use the pairs of names already made.
5. Show each tool that still has no match on a line of its own, under Millbrook's name for it.
6. Read Millbrook's list each minute, as the page reads that of our own desk.

## Inputs

- Our own reader, in `src/shelf/ours.ts`.
- The reader of Millbrook's list, in `src/shelf/millbrook.ts`, with the pairs of names already made.
- The maker's number of each tool, in both lists.

## Proof first

Two tests that fail: a tool with one maker's number and two names is shown once, and a tool with no match is shown on its own line. Then the list of Millbrook's tools that are missing from the page today, to compare with at the end.

## Who gains

Members, who go to the library that has the tool.

## When it stops

Nothing ends it early: Millbrook's list can be read, and a tool that the number does not match still gets its own line.

## Settled here

- A number that stands on more than one tool in either list matches nothing, since it cannot say which tool is meant.
- The estimate counts from 19 November 2026, when the way of matching changed. The two days spent on names come before it.
```

## Commit message

```text
plan: match Millbrook's tools by the maker's number

The page shows six in ten of Millbrook's tools. The others are missing
because the two libraries name the same tool differently. Matching names
by hand has taken two days against an estimate of nine minutes, so this
is the step back.

The third work plan now matches by the maker's number, which both lists
hold and nobody has tried. A tool without a match gets its own line.
Two proofs are added, because the old test passed with tools missing.

Both criteria of the delivery plan keep their words. "Most tools" was
proposed and is not taken: members still ask for the missing tools every
week. The plan stays live, and the card stays named until it has ended.
```

## Who does what next

1. **Whoever carries this out** makes the edits, stages everything under `.agent/plans/tiers/`, and runs `pnpm agent-tools:plans`. They mend any error, then commit.
2. **Implementer (`implementer-4`)** stops matching names and starts on the job above, with the count first. If it needs a file other than `src/shelf/millbrook.ts` changed, it asks me before touching it.
3. **Coordinator (me)** reads the count when it comes. If few tools match, many will stand on the page twice under two names, and I then decide whether that needs more work.
4. **Code Reviewer** reviews the change before its pull request opens.
5. **Reviewer**, who did none of the work, runs the proofs as written before anything is called done. For criterion 2, that the page shows each of Millbrook's tools, the fifty tools are picked from Millbrook's list, not from our page, or missing tools would not be noticed.
6. **Coordinator (me)** closes the third job and the delivery plan once every criterion is met. After the step back on "Two libraries lend as one", and if it says to continue, I write the card's plan in full. Nobody starts on the card before then.
