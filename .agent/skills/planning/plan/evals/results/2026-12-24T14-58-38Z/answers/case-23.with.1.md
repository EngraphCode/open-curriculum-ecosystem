The plan stays `live`, and the third job stays open but goes back from its Implementer to wait for Millbrook.

- **Not done:** criterion 2, that the page shows Millbrook's shelf, is not met.
- **Not abandoned:** members use the page and still ask for Millbrook's tools.
- **Criterion 2 keeps its words:** the Reviewer found no other way to meet it, which is not a finding that it was wrong to ask for.

Two files change. None is new and none goes away.

## 1. `.agent/plans/tiers/delivery-plans/one-library-1.md`

In `pull_requests`, a new entry goes between `"#A"` and `"#B"`. The rest of the front matter stays as it is.

```yaml
  - id: "#answer"
    repository: tool-library
    risk: plain
    work_plans:
      - c93d7f42-0b8a-4e2b-8c66-3a8f6eac5d03
```

The paragraph under the title becomes:

```markdown
Members will see on one page which tools are on the shelf, in our library and in Millbrook's. The page already shows our own; to learn what Millbrook has, they must still walk there. The page reads our desk's list, and will show Millbrook's tools once that library has a record that the page can read.
```

The text under `## Riskiest assumption` becomes:

```markdown
That Millbrook's list can be read by our page. This has been false since 2 November 2026, when Millbrook gave up its computer. It writes its loans on paper cards, and has no date for anything else. [The work plan for Millbrook's shelf](../work-plans/one-library-1-03.md) depends on it.
```

At the end of the file, after `## When it stops`, add:

```markdown
## Settled here

This plan stays open, with criterion 2, that the page shows what is on Millbrook's shelf, not met. On 19 November 2026, 300 members a week look at the page for our own tools, and members ask every week for Millbrook's. So the plan is neither done nor abandoned.

Criterion 2 keeps its words. On 18 November 2026 a Reviewer who did none of the work found that what members use now is right and can stay as it is. The Reviewer found no other way to know what is on Millbrook's shelf, and did not find the criterion inappropriate.

Millbrook will not be asked again for a daily report by hand: it has two people, and said no.

The work for Millbrook waits for the pull request `#answer`. The Coordinator opens it when Millbrook has a record that our page can read. It writes into that work plan where the record is, and takes out the edge.
```

## 2. `.agent/plans/tiers/work-plans/one-library-1-03.md`

`edges: []` becomes:

```yaml
edges:
  - kind: ordering
    pull_request: "7b0f2c86-54a4-4a49-8f0e-0a5be3c0f7d2#answer"
    result: Millbrook has a record of what is on its shelf that our page can read, and we know where it is.
```

These lines go, so the front matter ends at `estimate_minutes: 9`:

```yaml
taken_by:
  role: Implementer
  agent: implementer-4
taken_at: 2026-11-18T13:20:00Z
```

There is no `closed`, because the work has not ended.

The paragraph under the title becomes:

```markdown
The page of the shelf will show Millbrook's tools beside ours. Members now walk to Millbrook to find out. Millbrook writes its loans on paper cards, so there is nothing for the page to read yet; once there is a record that it can read, the page will read it as it reads that of our own desk.
```

The text under `## Job` becomes:

```markdown
Read Millbrook's record, and show each of its tools with whether it is on the shelf.
```

The text under `## Inputs` becomes:

```markdown
Our own reader, in `src/shelf/ours.ts`. Where Millbrook's record is, which the pull request that this work waits for will write here.
```

The text under `## When it stops` becomes:

```markdown
While Millbrook has no record that can be read, the work waits and does not end. It ends early only if members no longer want Millbrook's tools on the page.
```

`one-library.md` and `one-library-2.md` do not change. The second delivery plan stays `named`, since only one may be live at a time.

## Commit message

```text
Keep the plan for both libraries open while Millbrook has no list to read

Millbrook gave up its computer on 2 November and writes its loans on
paper cards, with no date for anything else. Its two people cannot tell
us each day what is out. Nothing has been written for Millbrook.

The delivery plan stays live and its criteria are unchanged. The page is
in use for our own tools, 300 members a week, and members still ask for
Millbrook's, so the plan is neither done nor abandoned. A Reviewer who
did none of the work found on 18 November that what is in use is right,
and found no other way to know what is on Millbrook's shelf.

The work plan for Millbrook's shelf is given back by implementer-4. It
now waits for a pull request, #answer, that will record where Millbrook's
list can be read.
```

## Who does what next

1. **Whoever carries this out** makes the edits and stages every change under `.agent/plans/tiers/`. They then run `pnpm agent-tools:plans`, mend any error and commit. I have not run the check. It should show the Millbrook work as not ready.
2. **implementer-4** stops work on this job, writes nothing for Millbrook, and is free for other work.
3. **I, the Coordinator,** do three things:
   - **Millbrook:** I ask them once to tell us if they get a record that can be read. If they do, I open `#answer`, and once it is merged I give the job to an Implementer.
   - **Our desk:** I give them an answer for members: "Our own tools are on the page. Millbrook's will follow when Millbrook has a list we can read, and there is no date for that."
   - **The owner:** I tell them that criterion 2 is unmet with no date. This plan therefore keeps its live place, and the plan for one card cannot start. Whether the bet on two libraries is still worth holding open is theirs to decide.
4. **The Reviewer** has nothing to do now. Before this plan is called done, a Reviewer who did none of the work checks both criteria, with fifty tools compared at each shelf.
