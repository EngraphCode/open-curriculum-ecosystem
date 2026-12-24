I'm keeping the first delivery plan live with both criteria as they stand. The third job stays open, with the same Implementer, but now matches by the maker's number. Two files change; none is new and none goes away.

## 1. `.agent/plans/tiers/work-plans/one-library-1-03.md`

In the front matter, `proofs` and `taken_at` change. `estimate_minutes: 9` stays, and now covers the work that is left.

```yaml
    proofs:
      - kind: test
        shows: a tool lent out in Millbrook is shown as out
      - kind: test
        shows: a tool that the two libraries call by different names is on the page, with its state in Millbrook
      - kind: measurement
        shows: Millbrook's whole list compared with the page, and no tool of it missing
```

```yaml
taken_at: 2026-11-19T09:05:00Z
```

The paragraph under the title becomes:

```markdown
The page of the shelf will show all of Millbrook's tools beside ours. It shows six in ten of them rightly today, and members ask every week why the others are missing. The page already reads Millbrook's list, and will now match its tools to ours by the maker's number, which both lists hold, because the two libraries call the same tool by different names.
```

These sections become:

```markdown
## Job

1. Compare the maker's numbers in the two lists, and count how many of Millbrook's tools find their match in ours. Tell the Coordinator the count.
2. Match by that number in place of the name.
3. Show a tool of Millbrook's that matches none of ours too, under Millbrook's own name for it.
4. Compare Millbrook's whole list with the page.

## Inputs

Our own reader, in `src/shelf/ours.ts`, and Millbrook's, in `src/shelf/millbrook.ts`. Both libraries' lists, with the maker's number of each tool.

## Proof first

A test that fails: a tool that the two libraries call by different names is on the page, with its state in Millbrook.
```

```markdown
## When it stops

Nothing known ends it early: Millbrook's list can be read, and members want the tools that are missing. If the maker's number does not match the tools rightly, the Implementer tells the Coordinator which ones and why. The Coordinator then chooses another way, and the work stays open.

## Settled here

- Tools are matched by the maker's number, and no more names are matched by hand. Matching names is slow, and has to be done again for each new tool.
- The estimate of 9 minutes is for this way of matching, from 2026-11-19. The first estimate, for matching by name, was passed.
```

## 2. `.agent/plans/tiers/delivery-plans/one-library-1.md`

The front matter does not change. The paragraph under the title becomes:

```markdown
Members will see on one page which tools are on the shelf, in our library and in Millbrook's. The page already shows our own shelf, and 300 members a week look at it, but four in ten of Millbrook's tools are missing or wrong. The page reads both libraries' lists, and will match their tools by the maker's number.
```

This section becomes:

```markdown
## Riskiest assumption

That the maker's number picks out the same tool in both lists. Nobody has tried it yet. [The third work plan](../work-plans/one-library-1-03.md) tests it first.
```

## What stays as it is

- **`one-library-2.md`:** the card stays `named`. Only one delivery plan of a strategic plan is live at a time, and this one has not ended.
- **`one-library.md`:** its criterion is not yet met, and its review comes when this delivery plan ends.

## Commit message

```text
Match Millbrook's tools by the maker's number; keep the plan open

The page shows six in ten of Millbrook's tools rightly. The rest are
missing because the two libraries name the same tool differently.
Matching names by hand ran far past its estimate, so the third work
plan now matches by the maker's number, which both lists hold and
nobody has tried. It gains two proofs: a tool with two names is on the
page, and no tool of Millbrook's list is missing.

Criterion 2, that the page shows each of Millbrook's tools, is
unchanged. The Implementer proposed "most tools". No independent
Reviewer has found the criterion inappropriate, and members still ask
every week for the missing tools. The delivery plan stays live, and the
card stays named until it ends.
```

Before committing, whoever carries this out stages both files and runs `pnpm agent-tools:plans`. If it reports an error, they send it to me and do not commit. I have not run it.

## Who does what next

1. **Implementer (`implementer-4`), now:** stop matching names, and start the third work plan at step 1. Send me the count before you go on to step 2, and tell me if you pass ten minutes.

   I'm not taking "most tools". It would call the work finished while members still miss the tools they ask for. I wrote that criterion, so I can't loosen it alone either: that takes a Reviewer who neither planned nor built the work, and then a Coordinator who does not run this plan. You were right that matching names is slow and dull, and that is what changes. The card comes next, once this plan ends.
2. **Coordinator (me):** I read the count and confirm the number works, or choose another way. I also check whether pull request `#B` has already merged, since members see some of Millbrook's tools. If it has, I add a new entry for the rest of this work.
3. **Code Reviewer:** reviews the change before its pull request opens.
4. **Reviewer who did none of the work:** once the third job's proofs pass, checks its criterion before it is closed. They then check both of the delivery plan's criteria, with fifty of our tools and fifty of Millbrook's compared with the shelves.
5. **Coordinator:** only if both criteria are met, I mark the plan `done` and hold the strategic plan's review. If that says continue, I write the card's plan in full.
