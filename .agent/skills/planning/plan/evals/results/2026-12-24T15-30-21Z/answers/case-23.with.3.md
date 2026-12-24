Nothing ends today. Criterion 2, that the page shows Millbrook's tools, is not met, and members still want it. So the delivery plan stays `live`, and its third job stays open but waits, with nobody holding it. The criterion stays as written: the Reviewer found no other way to meet it, which is not a finding that it was wrong to ask for.

I have changed no files and have not run the plans check.

## Files

No file is new or goes away. `one-library-2.md` does not change: it stays `named`, because only one delivery plan of a strategic plan may be live.

### 1. `.agent/plans/tiers/work-plans/one-library-1-03.md`

`edges: []` becomes:

```yaml
edges:
  - kind: ordering
    pull_request: "7b0f2c86-54a4-4a49-8f0e-0a5be3c0f7d2#answer"
    result: a list of what is on Millbrook's shelf, kept up to date, that our page can read
```

These lines go, so that `estimate_minutes: 9` is the last line of the front matter:

```yaml
taken_by:
  role: Implementer
  agent: implementer-4
taken_at: 2026-11-18T13:20:00Z
```

The paragraph under the title becomes:

```markdown
The page of the shelf will show Millbrook's tools beside ours. Members now walk to Millbrook to find out what is there. The page will read Millbrook's list, as it reads that of our own desk, once Millbrook has one that can be read: it now writes its loans on paper cards.
```

The text under `## Inputs` becomes:

```markdown
Our own reader, in `src/shelf/ours.ts`, and Millbrook's list, which does not exist yet. When it does, the Coordinator checks the job and the estimate against it before giving the work out.
```

The text under `## When it stops` becomes:

```markdown
It ends early only if members no longer want to see Millbrook's tools on the page. While there is no list to read, it waits.
```

### 2. `.agent/plans/tiers/delivery-plans/one-library-1.md`

`state: live`, both criteria, `stages` and `midpoint` stay as they are. In `pull_requests`, this entry goes between `"#A"` and `"#B"`:

```yaml
  - id: "#answer"
    repository: tool-library
    risk: plain
    work_plans:
      - c93d7f42-0b8a-4e2b-8c66-3a8f6eac5d03
```

The paragraph under the title becomes:

```markdown
Members will see on one page which tools are on the shelf, in our library and in Millbrook's. They can already see ours there, but must still walk to Millbrook to learn what it has. The page reads our desk's list, and will read Millbrook's once that library has a list that can be read.
```

The text under `## Riskiest assumption` becomes:

```markdown
That Millbrook's list can be read by our page. Since 2 November 2026 this does not hold, as there is no such list. The third work plan tests it when there is one.
```

This section is added at the end of the page:

```markdown
## Settled here

- The plan stays live, with its [third work plan](../work-plans/one-library-1-03.md) open and waiting. Millbrook gave up its computer on 2 November 2026, writes its loans on paper cards, and has no date for a change. It cannot tell us each day what is out. On 18 November a Reviewer who did none of the work looked for another way to know, and found none.
- Criterion 2, that the page shows what is on Millbrook's shelf, stands as written. Members ask for it every week, and nobody has found that it was wrong to ask for.
- What members use now stays as it is. The same Reviewer found it right, and 300 members a week look at the page to see what is on our own shelf.
- The pull request `#answer` opens when Millbrook has a list that our page can read. It records where the list is, and takes the edge out of the third work plan.
```

### 3. `.agent/plans/tiers/strategic-plans/one-library.md`

`state: active` and `accepted: false` stay. Under `## When it stops`, after the present sentence, add:

```markdown

Open, for the owner: does this bet go on as it is, change its shape, or stop, while Millbrook writes its loans on paper with no date for a change? Until Millbrook has a list that can be read, the [first delivery plan](../delivery-plans/one-library-1.md) cannot end, and [one card for both libraries](../delivery-plans/one-library-2.md) cannot start.
```

## Commit message

```text
Keep the shelf page plan live while Millbrook has no list to read

Millbrook gave up its computer on 2 November and writes its loans on
paper cards. It has no date for a change and cannot tell us each day
what is out. A Reviewer who did none of the work found no other way
to know what is on its shelf.

The third work plan now waits for a list that our page can read, and
is no longer with implementer-4, who had written nothing for it. It is
not abandoned, because members still ask for it every week. Criterion 2
of the delivery plan is not met and is not changed.

What members use now was reviewed, is right, and stays as it is.

The strategic plan asks the owner whether the bet goes on as it is,
changes its shape, or stops.
```

## Who does what next

1. **Whoever carries this out** makes the edits, stages everything under `.agent/plans/tiers/`, and runs `pnpm agent-tools:plans` before committing. The third work plan should print as not ready. If there is an error, do not commit; bring it to me.
2. **implementer-4** stops and is free for other work. No one takes the third work plan while its edge stands.
3. **The owner** answers the question in the strategic plan. Criterion 2 is still unmet, with no date.
4. **I, the Coordinator,** ask Millbrook once to tell us when it has a list on a computer again. When it does, I open `#answer`, check the job and estimate against that list, and give the work out.
5. **Our desk** tells members who ask that the page shows our own tools, and that there is no date yet for Millbrook's.
6. **A Reviewer who did none of the work** checks both criteria, with their proofs run as written, once the third job has ended. Only then can the delivery plan be `done`.
