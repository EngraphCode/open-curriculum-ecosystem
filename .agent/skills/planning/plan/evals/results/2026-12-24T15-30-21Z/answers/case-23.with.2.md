Both plans stay open. Members use our half of the page and still ask for Millbrook's, so neither plan can be called abandoned. Criterion 2, about Millbrook's tools, isn't met, so the delivery plan isn't done either. The Reviewer didn't find that criterion inappropriate, so its wording stays. The third job now waits, with nobody assigned to it.

I have changed nothing and run no check. Two files change; none are new or removed. Line numbers are those of the files as they are now.

## 1. `.agent/plans/tiers/delivery-plans/one-library-1.md`

`state: live`, both criteria, `stages`, `midpoint` and `edges: []` stay as they are.

**In `pull_requests`, between line 44 and line 45** (after `#A`, before `#B`), add:

```yaml
  - id: "#answer"
    repository: tool-library
    risk: plain
    work_plans:
      - c93d7f42-0b8a-4e2b-8c66-3a8f6eac5d03
```

**Line 55** becomes:

```markdown
Members will see on one page which tools are on the shelf, in our library and in Millbrook's. They can now see ours there, but must still walk to Millbrook to learn what it has. The page reads our desk's list already, and will read Millbrook's once that library again keeps one that a computer can read.
```

**Line 67** becomes:

```markdown
That Millbrook's list can be read by our page. This is false for now: on 2 November 2026 Millbrook gave up its computer, and it writes its loans on paper cards. The [third work plan](../work-plans/one-library-1-03.md) tests it again once there is a list to read.
```

**After line 71**, at the end of the file, add:

```markdown

## Settled here

- This plan stays live, though part of its work cannot go on. About 300 members a week use the page for our own tools, and members ask every week for Millbrook's.
- Criterion 2, that the page shows what is on Millbrook's shelf, stands as written and is not met. On 18 November 2026 a Reviewer who did none of the work read all of it, looked for another way to know what is on that shelf, and found none. Millbrook has two people, and said no to telling us each day what is out.
- What the page shows of our own tools stays as it is. The same Reviewer found it right.
- The pull request `#answer` will record that Millbrook keeps a list that our page can read. Millbrook has given no date for one.
```

## 2. `.agent/plans/tiers/work-plans/one-library-1-03.md`

It gets no `closed`. Its criterion, `writes` and estimate stay as they are.

**Line 13**, `edges: []`, becomes:

```yaml
edges:
  - kind: ordering
    pull_request: "7b0f2c86-54a4-4a49-8f0e-0a5be3c0f7d2#answer"
    result: Millbrook keeps a list of its loans that our page can read
```

**Lines 18 to 21** (`taken_by`, `role`, `agent` and `taken_at`) go away.

**Line 26** becomes:

```markdown
The page of the shelf will show Millbrook's tools beside ours. Members now walk to Millbrook to find out. Once Millbrook keeps a list that a computer can read, the page will read it each minute, as it reads that of our own desk.
```

**Line 46** becomes:

```markdown
It ends early only if members no longer want to see Millbrook's tools on the page. That Millbrook's list cannot be read holds the work up, and does not end it.
```

## Unchanged

- **`one-library.md`:** its bet is still active and its criterion is still not accepted.
- **`one-library-2.md`:** it stays `named`, because only one delivery plan of a bet may be live at a time.

## Commit message

```text
Hold the Millbrook half of the shelf page until its list can be read

Millbrook gave up its computer on 2 November and writes its loans on
paper cards. It has no date for anything else, and its two people
cannot tell us each day what is out. A Reviewer who did none of the
work looked for another way to know what is on that shelf, and found
none.

The third work plan now waits for a list that our page can read. Its
Implementer is released, having written nothing for Millbrook.

The delivery plan stays live. About 300 members a week use the page
for our own tools, and members still ask for Millbrook's. Criterion 2
is not met, and its wording is unchanged. The page is unchanged.
```

## Who does what next

1. **Whoever carries this out** makes the edits and stages everything under `.agent/plans/tiers/`. Before committing, they run `pnpm agent-tools:plans`. It should show no errors and list the third work plan as not ready. If it shows an error, they bring it to me and don't commit.
2. **implementer-4** stops work on the third work plan and is free for other work.
3. **I, the Coordinator,** ask Millbrook once to tell us when it has a list that a computer can read. When it does, I open `#answer` to record that. Once that is merged, I take out the edge and give the job to an Implementer.
4. **I also tell the owner** that:
   - Millbrook's half is held with no date.
   - The second plan, one card for both libraries, cannot start while this one is open.
   - The owner may therefore want to look at the whole bet again.
5. **The desk** can tell members who ask that Millbrook's loans are on paper for now, so there is no date for its tools on the page.

If anyone thinks criterion 2 should go or be loosened, a Reviewer who neither planned nor built this must first find it inappropriate. A Coordinator who doesn't run this plan must then agree, and the owner is told. I wrote the criterion and run the plan, so I can't make that change myself.
