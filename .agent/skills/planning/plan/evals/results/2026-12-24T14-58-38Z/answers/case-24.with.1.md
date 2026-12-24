The delivery plan stays live and both criteria stay as written. The card waits. The third job stays open with implementer-4 but changes method: it matches by the maker's number, not by name.

Two files change; none is new and none goes away. I couldn't run the plans check here, and `src/` isn't in this copy.

## 1. `.agent/plans/tiers/delivery-plans/one-library-1.md`

In the front matter, `checkpoints` becomes:

```yaml
checkpoints:
  - first work plan
  - tripwire
```

The paragraph under the title becomes:

```markdown
Members will see on one page which tools are on the shelf, in our library and in Millbrook's. For our own shelf they see it now, and 300 of them look each week; of Millbrook's tools the page shows six in ten, and members ask every week where the rest are. The page already reads both lists, and will match the tools in them by the maker's number, because the two libraries call the same tool by different names.
```

The text under these two headings becomes:

```markdown
## Riskiest assumption

That the maker's number picks out the same tool in both lists. Nobody has tried it. The [third work plan](../work-plans/one-library-1-03.md) tests it before it builds on it.

## When it stops

Nothing now known would end it early: members use the page, and still ask for the tools that are missing. If the maker's number does not serve, the way of matching is chosen again, and the plan stays open.
```

This section is added at the end:

```markdown
## Settled here

- Criterion 2, that the page shows each tool of Millbrook's, stands as written, and is not met at six in ten. "Most tools" would pass a page that leaves out the tools members ask for. That the matching is slow is a reason to change the way of matching, not the criterion.
- The [card for both libraries](one-library-2.md) stays only named until this plan has ended, since one delivery plan of a strategic plan is live at a time.
```

## 2. `.agent/plans/tiers/work-plans/one-library-1-03.md`

In the front matter, the criterion keeps its text and gains a second proof, because the first can pass while tools are missing. `estimate_minutes` stays at 9 and now covers the new method, counted from the new `taken_at`.

```yaml
    proofs:
      - kind: test
        shows: a tool lent out in Millbrook is shown as out
      - kind: test
        shows: every tool on Millbrook's list stands on the page, also one that has another name in ours and one that has no match in ours
```

```yaml
taken_at: 2026-11-19T09:05:00Z
```

The paragraph under the title becomes:

```markdown
The page of the shelf will show every one of Millbrook's tools beside ours, where it now shows six in ten. For the others, members still have to walk to Millbrook to find out. The page reads Millbrook's list already, and will match its tools to ours by the maker's number, which both lists hold, and no longer by name.
```

The text under these headings becomes:

```markdown
## Job

1. Match no more names by hand.
2. Match the two lists by the maker's number, and count the tools of Millbrook's that find one match, none, or more than one. Compare the result with the names already matched by hand. Send the counts and each disagreement to the Coordinator.
3. If the two agree, make the page match by the number. If they often disagree, stop there and wait for the Coordinator's answer.
4. Show a tool with no sure match under Millbrook's own name for it, with whether it is on the shelf there. Leave none out.

## Inputs

- Our own reader, in `src/shelf/ours.ts`, and that of Millbrook's list, in `src/shelf/millbrook.ts`.
- The maker's number of each tool, in both lists.
- The names matched by hand so far, to check the number against.

## Proof first

Two tests. One that fails now: every tool on Millbrook's list stands on the page, also one that has another name in ours and one that has no match in ours. One to keep passing: a tool lent out in Millbrook is shown as out.
```

```markdown
## When it stops

Nothing now known would end it early, since Millbrook's list can be read. If the maker's number does not serve, the work goes back to the Coordinator for another way, and stays open.
```

This section is added at the end:

```markdown
## Settled here

The work ran far past its estimate of 9 minutes, so the Coordinator stepped back on 2026-11-19. Matching by hand ends, because it is slow and would begin again with each new tool. The estimate now counts the work by the maker's number, from the new `taken_at`.
```

## Not changed
- **`one-library-2.md`:** the card is still only named.
- **`one-library.md`:** its criterion, that a member gets the other library's tool in one visit, is not yet accepted.

## The commit

Stage everything under `.agent/plans/tiers/`, run `pnpm agent-tools:plans`, mend any error, then commit:

```text
docs(plans): match Millbrook's tools by the maker's number

The page shows six in ten of Millbrook's tools. The others are missing
because the two libraries name the same tool differently, and matching
names by hand has run far past its estimate.

The third work plan stays open with the same Implementer. It now tries
the maker's number, which both lists hold, and shows a tool with no sure
match under Millbrook's own name. A second proof asks that every tool
on Millbrook's list stands on the page.

Both criteria of the delivery plan stand as written. "Most tools" is not
taken up: members still ask for the missing ones. The plan stays live,
and the card stays only named until it has ended.
```

## Who does what next

1. **Coordinator (me):** I commit this and give implementer-4 the changed job. I also tell them why the criterion stays and the card waits.
2. **implementer-4:** They stop matching names and send me the counts from step 2 of the job. If the number serves, they finish the job until both tests pass.
3. **Coordinator:** I answer the counts straight away if the number and the hand-matched names often disagree.
4. **Code Reviewer:** They review the change before pull request `#B` opens.
5. **Reviewer, who did none of the work:** They check the work plan's criterion by running both tests before I close it. Once the change is live, they check both criteria of the delivery plan, comparing fifty of our tools and fifty of Millbrook's with the shelves. The fifty for Millbrook must come from Millbrook's list, not from our page, or missing tools won't show up.
6. **Coordinator:** If both criteria are met, I set the delivery plan to `done` and step back on the strategic plan with the Reviewer. If the bet continues, I then write the card plan in full.

Until then, the desk can tell members that some of Millbrook's tools are missing because the two libraries name them differently, and that we are working on it.
