The plan stays live, its two criteria stay as they are, and job 3 stays open with a new method: match by the maker's number. "Most tools" is refused. Members still ask for the missing tools every week, so the criterion is right and the work simply misses it. The page is also in use, so the job can't be abandoned either.

I haven't run the plans check, because I can't run anything here.

## Files that change

### `.agent/plans/tiers/work-plans/one-library-1-03.md`

The proofs of `#c1` become as below. The criterion's text is unchanged. The old proof alone could pass with four in ten tools missing, so I add two.

```yaml
    proofs:
      - kind: test
        shows: a tool lent out in Millbrook is shown as out
      - kind: test
        shows: a tool that the two lists name differently, with one maker's number, is shown once, and as out when it is lent out in Millbrook
      - kind: measurement
        shows: the tools on Millbrook's list that are not on the page, of which there are none
```

The job is given again to the same agent, so the time changes:

```yaml
taken_at: 2026-11-19T09:05:00Z
```

The summary under the title becomes:

```markdown
The page of the shelf will show all of Millbrook's tools beside ours. It now shows six in ten of them rightly, and members ask every week where the others are. The page reads Millbrook's list each minute, as it reads that of our own desk, and will match the two lists by the maker's number of each tool, because the libraries call the same tool by different names.
```

These sections become:

```markdown
## Job

1. Match the two lists by the maker's number. Compare the result with the tools that the page already shows rightly, and count the tools of Millbrook's that have no number, or one that fits more than one kind of tool.
2. If the number pairs two different tools, take the count and the examples to the Coordinator before going on.
3. Otherwise match by the number on the page, in place of the names.
4. Show each tool of Millbrook's that has no match on a line of its own, under Millbrook's name for it.

## Inputs

Our own reader, in `src/shelf/ours.ts`. The lists of both libraries, which hold the maker's number of each tool. The names matched so far, to check the number against.

## Proof first

A test that fails: a tool that the two lists name differently, with one maker's number, is shown once, and as out when it is lent out in Millbrook.
```

```markdown
## When it stops

Nothing now known would end it: Millbrook's list can be read, and members still ask for the missing tools. If the maker's number does not serve, the Coordinator chooses another way, and the work stays open.

## Settled here

Matching names by hand stops. Two days of it have left four in ten tools missing, and each new tool would need it again. Nobody has yet tried the maker's number, so step 1 tests it before the page relies on it.
```

`estimate_minutes: 9` stays as the forecast made before the start. The overrun is recorded in the commit.

### `.agent/plans/tiers/delivery-plans/one-library-1.md`

The front matter is unchanged, with `state: live` and both criteria word for word. The summary under the title becomes:

```markdown
Members will see on one page which tools are on the shelf, in our library and in Millbrook's. For our own shelf they can do so now, and 300 members a week look; of Millbrook's tools, the page shows only six in ten rightly. The page reads the lists of both libraries, and will match them by the maker's number of each tool.
```

This section becomes:

```markdown
## Riskiest assumption

That the maker's number names the same tool in both lists. The third work plan tests it, as its first step. That Millbrook's list can be read by our page is now shown.
```

### Files that do not change

- **New or removed files:** none.
- **`one-library-2.md` (the card):** it stays `named`. Only one delivery plan of a strategic plan is live at a time, and this one has not ended.
- **`one-library.md`:** it stays as it is, with its criterion not yet accepted.

## Commit message

```
Match Millbrook's tools by the maker's number; job 3 stays open

The page shows six in ten of Millbrook's tools rightly. The others are
missing because the two libraries name the same tool differently.

Step back: job 3 was estimated at 9 minutes, and matching names by hand
has taken two days. That stops. Both lists hold the maker's number, which
nobody has tried, so the job now tests it first and then matches by it.
A tool with no match is shown under Millbrook's own name.

The criteria stay as they were. "Most tools" was proposed and refused:
members still ask every week for the tools that are missing. Job 3 gains
two proofs, since its only one could pass with tools missing.

The delivery plan stays live, and the card stays only named until it ends.
```

## Who does what next

1. **Whoever commits this** stages both files, runs `pnpm agent-tools:plans`, and mends any error before committing.
2. **The Implementer (implementer-4)** starts on this message:
   > Stop matching names. Your finding that the names differ is what changed the plan. Match by the maker's number instead, starting with step 1 of job 3, and send me the counts from it. If the number pairs two different tools, wait for my answer; otherwise go straight on. The criterion stays at "each tool", and the card waits until this plan has ended.
3. **I, the Coordinator,** read those counts. If the number does not serve, I choose another way.
4. **The Code Reviewer** reviews the change before pull request `#B` opens.
5. **A Reviewer who did none of the work** checks each criterion with its proof run as written. That includes comparing fifty of Millbrook's tools with the shelf there. They also answer the plan's own review: can a member now do what the title says?
6. **I** then close job 3 and the delivery plan, if every criterion is met. The step back on the whole bet follows, and if it says continue, I write the card's plan in full. That plan has to settle which library answers for a lost tool.
