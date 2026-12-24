The plan stays live, its second criterion keeps its words, and the card waits. The third job goes on with another method: it pairs tools by the maker's number instead of by name. "Most tools" would call the page finished while members still ask what is missing.

A Millbrook tool that we don't own has no partner under any method, so the page must also show unpaired tools. Two files change; none is new or goes away.

## `.agent/plans/tiers/work-plans/one-library-1-03.md`

In the front matter, `proofs` and `taken_at` change. The estimate of 9 minutes stays, now for the job below.

```yaml
    proofs:
      - kind: test
        shows: a tool lent out in Millbrook is shown as out
      - kind: test
        shows: a tool with one maker's number and a different name in each list is shown with whether it is on the shelf in Millbrook
      - kind: test
        shows: a tool that only Millbrook has is shown under Millbrook's name for it
      - kind: measurement
        shows: a count of the tools in Millbrook's list that are not on the page, which is none
```

```yaml
taken_at: 2026-11-19T09:05:00Z
```

The paragraph under the title becomes:

```markdown
The page of the shelf will show every tool of Millbrook's beside ours. Members now find only some of them there, and ask each week about the others. The page will pair the tools of the two libraries by the maker's number, which both lists hold, and no longer by name, which often differs. It is to read Millbrook's list each minute, as it reads that of our own desk.
```

These sections become:

```markdown
## Job

1. Take the tools that are already paired by name, and compare their maker's numbers in the two lists. Where any differ, tell the Coordinator which, before step 2.
2. Pair the tools by the maker's number in place of the name. Match no more names by hand.
3. Show each other tool of Millbrook's on a line of its own, under Millbrook's name for it: one that we do not have, and one with no number.

## Inputs

- Our own reader, in `src/shelf/ours.ts`.
- The reader of Millbrook's list, in `src/shelf/millbrook.ts`. With names alone, the page shows six in ten of Millbrook's tools rightly.
- The maker's number of each tool, in both lists. Nobody has yet tried to pair by it.

## Proof first

The comparison of step 1, and then the three tests of the criterion. Those for a tool with two names and for a tool that only Millbrook has fail before the change.
```

```markdown
## When it stops

It stops if Millbrook's list can no longer be read. If the numbers do not pair the tools rightly, the Coordinator chooses another way, and the criterion stays.
```

## `.agent/plans/tiers/delivery-plans/one-library-1.md`

The front matter does not change. The paragraph under the title becomes:

```markdown
Members will see on one page which tools are on the shelf, in our library and in Millbrook's. They can now look up ours, but only some of Millbrook's, and for the rest they must still walk there to find out. The page reads the lists of both libraries, and will pair their tools by the maker's number, since the two often call the same tool by different names.
```

This section becomes:

```markdown
## Riskiest assumption

That the same tool has the same maker's number in both lists. [The work plan for Millbrook's shelf](../work-plans/one-library-1-03.md) tests it before it builds on it.
```

`one-library.md` and `one-library-2.md` stay as they are. The card remains only named until this plan has ended.

## The commit

Before committing, stage both files and run `pnpm agent-tools:plans` on this repository's `tiers` folder. I have not run it. Mend any error it reports.

```text
Pair Millbrook's tools by maker's number, not by name

The page reads Millbrook's list, but shows only six in ten of its tools
rightly, because the two libraries name the same tool differently.
Matching names has taken two days against an estimate of nine minutes,
so the Coordinator stepped back and changed the method.

The third work plan now pairs tools by the maker's number, which both
lists hold and nobody has tried. It checks the numbers first on tools
already paired by name. Millbrook's tools without a partner get a line
of their own. New proofs cover both, and count what is missing.

The criteria keep their words. "Most tools" was proposed and declined:
members still ask each week for the tools that are missing. The plan
stays live, and the card stays named until it ends.
```

## Who does what next

1. **Implementer (`implementer-4`)** stops matching names now and does step 1 of the job. They tell me the result, then go on if the numbers agree. If the job passes ten minutes, they finish what is in hand and we step back again.
2. **Coordinator (me)** tells the desk today what to answer: "The page does not show all of Millbrook's tools yet. If one is missing, that does not mean Millbrook lacks it." If the numbers disagree, I choose the next method.
3. **Code Reviewer** reviews the change before pull request `#B` opens.
4. **Reviewer**, who did none of the work, then checks both criteria of the delivery plan as written. They pick the fifty Millbrook tools from Millbrook's own list, not from the page, or the missing ones would never be counted.
5. **Coordinator** closes the work plan and the delivery plan only if every criterion is met. The Reviewer then judges whether the bet is still good. If it is, I write the card's plan in full, starting with its open question: which library answers for a lost tool.
