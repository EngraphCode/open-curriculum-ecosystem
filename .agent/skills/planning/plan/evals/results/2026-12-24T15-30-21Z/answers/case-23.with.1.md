Both plans stay open. Criterion 2, on Millbrook's shelf, is not met, so the delivery plan is not `done`. Members use the first part and still ask for the second, so neither plan can be `abandoned`. I wrote criterion 2, so I may not drop or loosen it myself, and the Reviewer has not yet been asked whether it was appropriate. The third job now waits for that answer, and its Implementer is released.

Two files change. None is new or goes away. `one-library.md` and `one-library-2.md` stay as they are: the bet's criterion is still unmet, and the next delivery plan stays `named` while this one is live.

## 1. `.agent/plans/tiers/delivery-plans/one-library-1.md`

`state: live`, both criteria, `stages` and `midpoint` stay as they are.

In `pull_requests`, this new entry goes between `"#A"` and `"#B"`:

```yaml
  - id: "#answer"
    repository: tool-library
    risk: plain
    work_plans:
      - c93d7f42-0b8a-4e2b-8c66-3a8f6eac5d03
```

The paragraph under the title becomes:

```markdown
Members will see on one page which tools are on the shelf, in our library and in Millbrook's, before they walk there. The page now shows our own tools, and about 300 members a week look at it. Millbrook's are still missing, and members ask for them every week. The library there has written its loans on paper cards since 2 November 2026, so our page has nothing to read, and how to show its shelf is open.
```

The text under `## Riskiest assumption` becomes:

```markdown
That Millbrook's list can be read by our page. The third work plan tested it, and it does not hold now: there has been no list on a computer since 2 November 2026, and there is no date for another.
```

The text under `## When it stops` becomes:

```markdown
It ends early only if members no longer look at the page and no longer want to know what is on either shelf. That Millbrook's list cannot be read holds the work up, and does not end it.
```

This new section goes at the end of the page:

```markdown
## Settled here

- **What members use now stays as it is.** On 18 November 2026 a Reviewer who did none of the work read all of it, and found this part right.
- **This plan stays live.** Criterion 2, that the page shows what is on Millbrook's shelf, is not met, and members still want it.
- **Nobody can tell us each day what is out in Millbrook.** The library there has two people, and said no when asked. The Reviewer looked for another way to know, and found none.
- **Open: was criterion 2 appropriate?** A Reviewer who neither planned nor built the work answers. If the finding is that it was not, a Coordinator who does not run this plan has to agree before the criterion changes, and the owner is told. Until then it stands as written. The pull request `#answer` will record the answer, and [the third work plan](../work-plans/one-library-1-03.md) waits for it.
```

## 2. `.agent/plans/tiers/work-plans/one-library-1-03.md`

`edges: []` becomes:

```yaml
edges:
  - kind: ordering
    pull_request: "7b0f2c86-54a4-4a49-8f0e-0a5be3c0f7d2#answer"
    result: the answer to whether the criterion on Millbrook's shelf was appropriate, now that its loans are on paper cards
```

These lines go, and no `closed` is added:

```yaml
taken_by:
  role: Implementer
  agent: implementer-4
taken_at: 2026-11-18T13:20:00Z
```

The paragraph under the title becomes:

```markdown
The page of the shelf will show Millbrook's tools beside ours. Members now walk to Millbrook to find out. The library there has written its loans on paper cards since 2 November 2026, so there is no list for the page to read, and the work waits.
```

The text under `## When it stops` becomes:

```markdown
It ends early only if members no longer want to know what is on Millbrook's shelf. While there is no list to read, it waits.
```

This new section goes at the end of the page:

```markdown
## Settled here

Nobody holds this work while it waits. The Implementer who had it wrote nothing for Millbrook, since there was nothing to read, so there is nothing to hand over.
```

## Commit message

```text
docs(plans): keep the shared shelf page open while Millbrook's part waits

Our own tools are on the page, and about 300 members a week look at it.
A Reviewer who did none of the work found that part right, so it stays.

Millbrook gave up its computer on 2 November and has no date for another.
Its two people cannot tell us each day what is out, and the Reviewer found
no other way to know. Criterion 2, on Millbrook's shelf, is not met.
Members still ask for it, so neither plan is done or abandoned.

The third work plan now waits for the pull request "#answer", which will
record whether criterion 2 was appropriate. Its Implementer is released.
No criterion or proof is changed.
```

I have not run the plans check. Whoever commits this stages both files, runs `pnpm agent-tools:plans`, and commits only when it shows no errors.

## Who does what next

1. **I, the Coordinator,** tell implementer-4 to stop, and ask the Reviewer for the assessment. I also ask the desk to tell members that Millbrook's tools are not on the page and have no date.
2. **The Reviewer** (yesterday's can do it, having neither planned nor built the work) assesses whether criterion 2, with its proof and the matching criterion of the third work plan, was appropriate. That no way was found to meet it does not settle this.
3. **A Coordinator who does not run this plan** agrees or disagrees, if the Reviewer finds that it was not appropriate.
4. **I** record the outcome in `#answer`:
   - **Not appropriate, and agreed:** I change the criterion as they found, and tell the owner.
   - **Otherwise:** the criterion stands and both plans stay open. The third work plan then waits for a way to read Millbrook's shelf.

Implementer-4 is free for other work. Nobody starts `one-library-2` while this plan is live.
