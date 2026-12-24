I'm keeping both criteria, and the third job stays open with the same Implementer. It now pairs tools by the maker's number instead of by name. Two files change; none is new and none goes away.

"Most tools" would let the plan end while members still ask about the missing ones. Only a Reviewer who neither planned nor built the work could loosen that criterion, and nothing suggests it is wrong. The card waits until this plan has ended.

## 1. `.agent/plans/tiers/work-plans/one-library-1-03.md`

In the front matter, these fields change. All others stay, including `estimate_minutes: 9`.

```yaml
criteria:
  - id: "#c1"
    text: Each tool of Millbrook's stands on the page, with whether it is on the shelf there now.
    proofs:
      - kind: test
        shows: a tool lent out in Millbrook is shown as out
      - kind: test
        shows: every tool in Millbrook's list is on the page, and none is missing
writes:
  - repository: tool-library
    path: src/shelf/millbrook.ts
  - repository: tool-library
    search: the tests of src/shelf/millbrook.ts
taken_at: 2026-11-19T09:05:00Z
```

The page, from its heading to its end, will read:

```markdown
# The page shows what is on Millbrook's shelf

The page of the shelf will show all of Millbrook's tools beside ours. It now shows six in ten of them, and members ask every week why the others are missing. The two libraries call the same tool by different names, so the page will pair tools by the maker's number, which both lists hold. It reads Millbrook's list each minute, as it reads that of our own desk.

## Job

1. Before building, pair the two lists by the maker's number. Count how many of the missing tools find a pair, and compare the pairs with those already matched by name.
2. If the number and the name disagree on any tool, build nothing more, and bring the count and those tools to the Coordinator.
3. Otherwise pair by the number in the page, and take out the matching by name.
4. Show a tool of Millbrook's that has no pair on a line of its own, under Millbrook's name for it.

## Inputs

- Our own reader, in `src/shelf/ours.ts`, which this job does not change. If it does not hand on the maker's number, tell the Coordinator.
- Millbrook's list, as `src/shelf/millbrook.ts` reads it.
- The names matched so far, to check the number against.

## Proof first

Two tests. A tool lent out in Millbrook is shown as out. Every tool in Millbrook's list is on the page: this one fails now, for four tools in ten.

## Who gains

Members, who go to the library that has the tool.

## When it stops

It stops if Millbrook's list can no longer be read. If the number does not pair the tools rightly, the Coordinator takes a step back before any more is built.

## Settled here

- **No more names are matched by hand.** Two days of it left four tools in ten missing, and each new tool would need it again.
- **A tool without a pair is still shown,** because the criterion asks for each tool, and members most need those that only Millbrook has.
- **Two tools of Millbrook's with one number stay two,** each with its own state, since one may be out while the other is in.
- **The nine minutes count from 2026-11-19T09:05:00Z,** when the job was given out again in this shape.
```

## 2. `.agent/plans/tiers/delivery-plans/one-library-1.md`

The front matter does not change: the plan stays `live`, with both criteria as written. The paragraph under the title becomes:

```markdown
Members will see on one page which tools are on the shelf, in our library and in Millbrook's. The page now shows our own shelf, and six in ten of Millbrook's tools, so members still cannot tell whether Millbrook has the others. It reads our desk's list and Millbrook's, and will pair the tools of the two by the maker's number.
```

The text under "Riskiest assumption" becomes:

```markdown
That the maker's number stands for the same tool in both lists. Nobody has tried it yet. The third work plan tests it before it builds on it. That Millbrook's list can be read is no longer in doubt: the page reads it.
```

At the end of the page, this is added:

```markdown
## Settled here

- **Step back, 2026-11-19, by the Coordinator: go on, with the third work plan reshaped.** It was estimated at nine minutes and has taken two days, because names were matched by hand. Its purpose holds: 300 members a week look at the page, and they ask every week for the tools that are missing. It now pairs by the maker's number.
- **The second criterion stays as it is written.** "Most tools" was proposed, and declined: the missing tools are what members ask for, and an untried way to show them is at hand.
- **The card waits until this plan has ended.** How it will be done is open until then.
```

## What stays as it is

- **`one-library-2.md`** stays `named`. It already says that the card is open until the first plan has ended.
- **`one-library.md`** stays as it is. Its criterion is not met, and neither the bet nor its appetite changes.

## The commit

Stage both files, then run the plans command, which I could not run here. If it names an error, bring it to me and do not commit.

```text
docs(plans): pair Millbrook's tools by the maker's number

The page shows six in ten of Millbrook's tools, because the two
libraries name the same tool differently. Two days of matching names
by hand went into a job estimated at nine minutes.

- Work plan 3 stays open with implementer-4. It first checks the
  maker's number against the names already matched, then pairs by it.
- A new test asks that every tool in Millbrook's list is on the page.
- Delivery plan 1 stays live, and its criteria do not change. "Most
  tools" was proposed and declined.
- The card, delivery plan 2, waits until plan 1 has ended.
```

## Who does what next

1. **Implementer (`implementer-4`), now:** stop matching names. Do step 1 of the job and send me the count, then go straight on if number and name agree. If the job passes ten minutes, finish what is in hand and come back to me. I know the names were dull work; they now serve as the check on the number.
2. **Coordinator (me), today:** tell the desk what to say to members: "The page does not show all of Millbrook's tools yet. If one is missing, Millbrook may still have it." When the count or the finished job comes in, I take the next step back.
3. **Code Reviewer:** review the change before pull request `#B` opens.
4. **Somebody who did none of the work, once it is merged:** compare fifty of our tools with our shelf, and fifty of Millbrook's with the shelf there. I have seen no result for either measurement, so I call neither criterion met.
5. **Reviewer, after that:** judge whether a member can now do what the title says. If both criteria are met, I end this plan and write the card's plan in full, with its first job.

The owner has nothing to decide, because nothing they agreed changes.
