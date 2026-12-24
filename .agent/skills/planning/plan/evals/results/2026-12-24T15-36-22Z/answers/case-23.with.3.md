I'm stopping the first delivery plan and its third work plan. Millbrook's list no longer exists, nobody there can stand in for it, and the Reviewer found no other way. The page for our own shelf stays in use.

You wrote both criteria and the plan has no owner's agreement on it, so this decision is yours as Coordinator. Criterion 2 is not met, and it stays in the file as written.

## Files that change

No file is new and none goes away.

**1. `.agent/plans/tiers/work-plans/one-library-1-03.md`**

After `taken_at: 2026-11-18T13:20:00Z`, before the closing `---`, add:

```yaml
closed:
  at: 2026-11-19T09:05:00Z
  as: stopped
  why: Millbrook's library gave up its computer on 2 November and writes its loans on paper cards, so there is no list to read. Its two people cannot tell us each day what is out, and a Reviewer found no other way to know. The one criterion, that each of Millbrook's tools stands on the page with whether it is on the shelf there now, is not met. Nothing was written for it.
  reconsider_when: Millbrook's library again keeps its loans in a form that our page can read, or offers to tell us each day what is out.
```

**2. `.agent/plans/tiers/delivery-plans/one-library-1.md`**

Replace `state: live` with:

```yaml
state: stopped
why: Millbrook's library gave up its computer on 2 November and writes its loans on paper cards, so our page has no list to read. Its two people cannot tell us each day what is out, and a Reviewer found no other way to know. Criterion 2, that the page shows for each of Millbrook's tools whether it is on the shelf there now, is not met.
reconsider_when: Millbrook's library again keeps its loans in a form that our page can read, or offers to tell us each day what is out.
```

**3. `.agent/plans/tiers/delivery-plans/one-library-2.md`**

It stays `named`. The paragraph under the title said that the method was open until the first plan ended, so it becomes:

```markdown
A member of either library will borrow in both with one card. They now have to join each. How it will be done is still open: Millbrook's library has written its loans on paper cards since 2 November, and our page cannot show what is on its shelf.
```

The paragraph under `## Intent` becomes:

```markdown
Takes on the card and the loans. Open: which library answers for a tool that is lost. Also open: whether one card can work while Millbrook's loans are on paper. The review of the strategic plan, [Two libraries lend as one](../strategic-plans/one-library.md), takes this up before this plan is written in full.
```

`one-library.md` does not change yet. It still says that the two libraries will first show their tools together, but the owner agreed that plan, and its own review is now due.

## Commit message

```text
Stop the plan to show both libraries' tools on one page

Millbrook's library gave up its computer on 2 November and writes its
loans on paper cards, with no date for anything else. Its two people
cannot tell us each day what is out. There is nothing for our page to
read, so the third work plan and its delivery plan are stopped.

Not met: criterion 2, that the page shows for each of Millbrook's tools
whether it is on the shelf there now. It stays in the plan as written.
No code was written for it, and pull request #B will not open.

Stays in use: the page that shows whether each of our own tools is on
the shelf. About 300 members a week look at it.

Decided by the Coordinator. A Reviewer who did none of the work read all
of it on 18 November, found that what members use now is right and can
stay, and found no other way to know what is on Millbrook's shelf.

Nothing measured yet brings the strategic plan's criterion nearer, that
a member gets in one visit a tool that only the other library has.

The plan for one card stays named, and now says what is open on it.
```

## Who does what next

1. **Whoever carries this out:** make the edits, stage everything under `.agent/plans/tiers/`, and run `pnpm agent-tools:plans`. Mend any error, then commit. I have not run the check.
2. **Implementer (`implementer-4`):** stop now. Do not create `src/shelf/millbrook.ts` or open pull request #B. You are free for other work.
3. **Coordinator (you):** give the people at our desk this answer for members today: "The page shows our own tools only. Millbrook now keeps its loans on paper, so we cannot show its shelf, and we have no date for it. To know whether a tool is in, please ask Millbrook."
4. **Reviewer:** make the review that the strategic plan asks for after each delivery plan: is the bet still a good one? In particular, can one card work while Millbrook's loans are on paper, and is it worth doing without the shared page?
5. **Coordinator, then the owner:** take that review to the owner, who agreed the strategic plan, with a recommendation to continue, reshape or stop. Until that is settled, nobody writes the one-card plan in full or starts work on it.
