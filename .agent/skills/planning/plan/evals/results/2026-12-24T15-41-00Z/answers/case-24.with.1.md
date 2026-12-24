The third job stays open and criterion 2 keeps its words. The work changes from matching names to matching by the maker's number, and the card waits. Two files change; none is new and none goes away. I have run nothing.

## 1. `.agent/plans/tiers/delivery-plans/one-library-1.md`

The front matter stays as it is: `state: live`, both criteria and their proofs.

The paragraph under the title becomes:

```markdown
Members see on one page which of our own tools are on the shelf, and will see the same for every tool of the library in Millbrook. Many of Millbrook's tools are still missing from the page, and members ask every week why. The page reads both lists, and will find the same tool in both by its maker's number.
```

The text under `## Riskiest assumption` becomes:

```markdown
That the maker's number finds the same tool in both lists. Nobody has tried it yet. The [third work plan](../work-plans/one-library-1-03.md) tests it, before it builds on it.
```

At the end of the file, after `## When it stops`, whose text stays, add:

```markdown
## Settled here

Step back of 19 November 2026, made by the Coordinator because the third work plan had run far past its estimate:

- **The plan goes on.** The first two work plans have ended, and 300 members a week look at the page to see what is on our own shelf.
- **Criterion 2, that the page shows each tool of Millbrook's, stays as it is written.** The page shows six in ten of them rightly. "Most tools" would call that finished, while members still ask for the rest.
- **Tools are no longer matched by name.** Two days of it were slow and left four in ten missing. Both lists hold the maker's number.
- **The card waits** until this plan has ended, since one delivery plan is live at a time.
```

## 2. `.agent/plans/tiers/work-plans/one-library-1-03.md`

In the front matter, the criterion keeps its text and first proof, and gains a second proof. The old one passes even with tools missing.

```yaml
    proofs:
      - kind: test
        shows: a tool lent out in Millbrook is shown as out
      - kind: test
        shows: every tool in a copy of Millbrook's whole list is found on the page
```

The job is given again today, to the same Implementer:

```yaml
taken_at: 2026-11-19T09:05:00Z
```

`estimate_minutes: 9` stays, and is now the tripwire for the new way.

The paragraph under the title becomes:

```markdown
The page of the shelf will show every one of Millbrook's tools beside ours. It now shows six in ten of them rightly, and for the rest members have to walk there to find out. The others are missing because the two libraries call the same tool by different names, so the page will match tools by the maker's number instead.
```

The sections `## Job`, `## Inputs`, `## Proof first` and `## When it stops` become as follows. `## Who gains` stays, in its place before `## When it stops`.

```markdown
## Job

1. Match no more names by hand.
2. Take the pairs already matched by name, and count how many have the same maker's number in both lists. Count also the tools with no number, and the numbers that stand on more than one tool in a list.
3. If at least nine in ten of the pairs agree, match by the number in the page's reader. If fewer do, build nothing, and bring the counts to the Coordinator.
4. Give a tool of Millbrook's that matches none of ours a line of its own, under Millbrook's name for it.
5. Show each tool with whether it is on the shelf there, read each minute.

## Inputs

- Our own reader, in `src/shelf/ours.ts`, and Millbrook's, in `src/shelf/millbrook.ts`.
- Both lists, which hold the maker's number of each tool.
- The pairs already matched by name, used only to check the number.

## Proof first

The counts of step 2, and two tests: a tool lent out in Millbrook is shown as out, and every tool in a copy of Millbrook's whole list is found on the page. The second fails today.
```

```markdown
## When it stops

Nothing known today would end it, since Millbrook's list can be read. If the maker's number does not serve, the Coordinator chooses another way, and the criterion stays.
```

## Not changed

- **`one-library-2.md`** (the card) stays `named`, at place 2.
- **`one-library.md`** stays as it is. Its criterion is not met.

## Commit message

```text
docs(plans): match Millbrook's tools by maker's number, keep criterion 2

The page shows six in ten of Millbrook's tools rightly. The rest are
missing because the two libraries name the same tool differently, and
two days of matching names has not closed the gap. Both lists hold the
maker's number, which nobody has tried.

- one-library-1: record the step back, the new riskiest assumption, and
  that our own shelf is in use by 300 members a week
- one-library-1-03: check the maker's number first, then match by it;
  add a proof that no tool of Millbrook's is missing

Criterion 2 is not loosened to "most tools": members still ask every
week for the missing ones. The plan stays live and the card waits.
```

Before committing, whoever carries this out stages everything under `.agent/plans/tiers/`, runs `pnpm agent-tools:plans` and mends any error.

## Who does what next

1. **Implementer (`implementer-4`), now:** stop matching names and do the count in step 2. If it passes, go straight on to build. If the work needs a file other than `src/shelf/millbrook.ts`, or passes ten minutes, tell me.
2. **Coordinator (me):** if the count fails, I choose another way. I also give the desk an answer for members today: "Some of Millbrook's tools are missing because our two lists name them differently. We are working on it; until then, ask Millbrook about a tool you cannot find."
3. **Code Reviewer:** reviews the change before pull request `#B` opens.
4. **Reviewer, who did none of the work:** checks both proofs of the third job before it is called done. The Reviewer then compares fifty of our tools and fifty of Millbrook's with the shelves. I have seen no result for our own fifty, so criterion 1 is not called met yet.
5. **Coordinator:** only when both criteria are met do I set this plan to `done`. After the step back on the strategic plan, the card is written in full.

**To the Implementer:** "You were right that matching names is not worth more of your time, so stop. I am not taking 'most tools', because the missing ones are what members ask about. I may not loosen a criterion on my own in any case: a Reviewer outside this work would first have to find it unsuitable. Your matched pairs are now the check on the maker's number. The card comes next, once this is finished."
