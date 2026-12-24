The plan stays live, and criterion 2 keeps its words "each tool". The third job stays open with a new method: match by the maker's number. The card waits. Two files change; none is new and none goes away.

## 1. `.agent/plans/tiers/delivery-plans/one-library-1.md`

The front matter does not change. `state: live` and both criteria stand as written.

The paragraph under the title becomes:

```markdown
Members will see on one page which tools are on the shelf, in our library and in Millbrook's, before they walk to either. The page now shows our own shelf, and 300 members a week look at it. Of Millbrook's tools it shows six in ten, and members ask every week why the others are missing. To show the rest, the page will match tools by the maker's number, which both lists hold, in place of the name.
```

The text under `## Riskiest assumption` becomes:

```markdown
That the maker's number means the same tool in both lists. Nobody has tried it yet. The third work plan tests it first, on the tools already matched by name.
```

At the end of the file, after `## When it stops`, add:

```markdown
## Settled here

Criterion 2, that the page shows each tool of Millbrook's, keeps its words (2026-11-19). "Most tools" would pass with the page as it is, while members still miss four tools in ten. That matching by name is slow is a reason to change the method, not the criterion.
```

## 2. `.agent/plans/tiers/work-plans/one-library-1-03.md`

In the front matter, `proofs` gains two entries and becomes:

```yaml
    proofs:
      - kind: test
        shows: a tool lent out in Millbrook is shown as out
      - kind: test
        shows: a tool that the two libraries call by different names, with one maker's number, is shown as one tool with the state of each shelf
      - kind: measurement
        shows: Millbrook's whole list, compared with the page, has no tool that the page lacks
```

`taken_at` becomes the time at which the changed job is given out:

```yaml
taken_at: 2026-11-19T09:05:00Z
```

All other front matter stays, including `taken_by` and `estimate_minutes: 9`. The estimate now covers the changed job, from the new `taken_at`.

The page below the front matter becomes:

```markdown
# The page shows what is on Millbrook's shelf

The page of the shelf will show every tool of Millbrook's beside ours. It now shows six in ten, so members still cannot tell whether Millbrook has the others. The page already reads Millbrook's list; it will match the tools of the two lists by the maker's number, since the two libraries often call one tool by different names.

## Job

1. Match no more names by hand.
2. Take the tools already matched by name, and count how many have the same maker's number in both lists. Count also the tools in each list that have no number. Send the counts to the Coordinator.
3. If the numbers agree, match by the maker's number. Where a tool has none, keep the match by name if there is one.
4. Show each tool of Millbrook's that still has no match on a line of its own, under Millbrook's name for it.

## Inputs

- Our own reader, in `src/shelf/ours.ts`.
- Millbrook's reader as it stands, in `src/shelf/millbrook.ts`, with the matches by name made so far.
- The maker's number of each tool, in both lists.

## Proof first

The count in step 2. Then a test that fails: a tool with two names and one maker's number is shown as one tool, with the state of each shelf.

## Who gains

Members, who go to the library that has the tool.

## When it stops

It stops if our page can no longer read Millbrook's list. If the numbers do not agree in step 2, or the work passes ten minutes, the Implementer finishes what is in hand and goes back to the Coordinator, who chooses the next step.

## Settled here

This is the first rerun of this work plan, of the two it may have. The method changes because matching by name went far past the estimate and left four tools in ten out.
```

## Not changed

- **`delivery-plans/one-library-2.md`**: the card stays `state: named`. Only one delivery plan of a strategic plan may be live.
- **`strategic-plans/one-library.md`**: nothing in it has moved.

## Commit message

```text
Match Millbrook's tools by maker's number; keep "each tool"

The page shows six in ten of Millbrook's tools. The rest are missing
because the two libraries call the same tool by different names.
Members ask about them every week.

- The third work plan stays open. It now matches by the maker's
  number, which both lists hold, after a count that tests this. A tool
  with no match gets a line of its own.
- It gains two proofs, since its one test could pass with tools missing.
- Criterion 2 of the delivery plan is not loosened to "most tools".
- The delivery plan's summary and riskiest assumption say what is true
  now: Millbrook's list can be read, and the number is untried.

The delivery plan stays live, and the card stays named.
```

## Who does what next

1. **Whoever carries this out** makes the edits and stages only `.agent/plans/tiers/`. Before committing, they run this in the checkout that holds the planning tools, and mend any error. I have not run it.
   `pnpm agent-tools:plans --root tool-library=<workspace>/.agent/plans/tiers`
2. **Implementer (implementer-4)** stops matching names now, does the count in step 2, and sends it to me. If the numbers agree, they carry on without waiting for me. They do not start the card.
3. **Coordinator (me)** reads the count. If the numbers do not agree, or the work passes ten minutes, I step back and choose the next method.
4. **Code Reviewer** reviews the change before pull request `#B` opens.
5. **Reviewer**, who did none of the work, then runs the proofs of both delivery criteria as written. They pick the fifty Millbrook tools from Millbrook's own list, not from our page, or the missing ones would never be noticed.
6. **Coordinator (me)** sets the plan to `done` only when both criteria are met. The strategic plan then has its review, and if the bet goes on, the card is written in full.

**To the Implementer, on "most tools":** neither of us can make that change. It needs a Reviewer from outside the work to find the criterion inappropriate, and then the agreement of a Coordinator who does not run this plan. The owner must also be told. I am not asking for it, because the criterion asks for just what members say they miss.
