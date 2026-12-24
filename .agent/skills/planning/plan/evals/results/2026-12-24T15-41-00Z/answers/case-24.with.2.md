The plan stays live. Criterion 2 keeps its words, "each tool", and the third job stays open with the same Implementer, who now tries the maker's number before matching any more names. Two files change; none is new or goes away.

## 1. `.agent/plans/tiers/work-plans/one-library-1-03.md`

In the front matter, one proof is added under `#c1`. The present proof would pass even with four tools in ten missing.

```yaml
    proofs:
      - kind: test
        shows: a tool lent out in Millbrook is shown as out
      - kind: test
        shows: every tool in Millbrook's list is on the page, also one that we call by another name and one that we do not own
```

The job is given again today, so the time changes:

```yaml
taken_at: 2026-11-19T09:05:00Z
```

The paragraph under the title becomes:

```markdown
The page of the shelf will show every one of Millbrook's tools beside ours. It now leaves out those that the two libraries call by different names, and members ask each week where they are. The page already reads Millbrook's list; it will now recognise a tool by its maker's number, which both lists hold, and no longer by its name alone.
```

The text under these three headings becomes:

```markdown
## Job

1. Match no more names by hand. Match the two lists by the maker's number, and count Millbrook's tools that find one of ours, those that find none, and those with no number.
2. Look at a sample of the pairs. If the number joins tools that are not the same, stop there and bring the counts to the Coordinator.
3. If the pairs are right, match by number in the page. Where a tool has no number, keep the match by name that is already made.
4. Show a tool that still matches none of ours under Millbrook's own name, with whether it is on the shelf there. Leave none out.

## Inputs

- Our own reader, in `src/shelf/ours.ts`.
- The reader of Millbrook's list, in `src/shelf/millbrook.ts`. On 2026-11-19, matching by name, the page showed six in ten of Millbrook's tools rightly.
- The maker's number of each tool, in both lists. Nobody has yet tried to match by it.

## Proof first

Two tests, of which the second fails today: a tool lent out in Millbrook is shown as out; and every tool in Millbrook's list is on the page, also one that we call by another name and one that we do not own.
```

Everything else stays, including the words of the criterion and `estimate_minutes: 9`, which records the first estimate. There is no `closed`.

## 2. `.agent/plans/tiers/delivery-plans/one-library-1.md`

The front matter does not change: `state: live`, and both criteria as written. The paragraph under the title becomes:

```markdown
Members will see on one page which tools are on the shelf, in our library and in Millbrook's. They can already look up our own, but only some of Millbrook's, so they still ask why the others are not there. The page reads both lists, and will recognise the same tool in each, whatever each library calls it.
```

The text under "Riskiest assumption" becomes:

```markdown
## Riskiest assumption

That the maker's number tells which tools in the two lists are the same. The third work plan tests it first, before anything is built on it.
```

A new section goes at the end of the page:

```markdown
## Settled here

- Criterion 2, that the page shows each tool of the library in Millbrook, keeps its words. "Most tools" would let the plan end while members still ask for the missing ones, and slow work does not show that the criterion was wrong.
- The third work plan goes on with a new method, the maker's number, since matching by name is slow and leaves tools out.
```

## Files that stay as they are

- **`one-library-2.md`** (the card) stays `named`. It says that how it will be done is open until the first delivery plan has ended, and that is still so.
- **`one-library.md`** (the strategic plan) is still true, and its review comes when this delivery plan ends.

## Commit message

```text
Keep "each tool" for Millbrook, and match by maker's number

The page shows six in ten of Millbrook's tools rightly. The rest are
missing because the two libraries name the same tool differently.
Two days of matching names has been slow, far past the estimate of
nine minutes, so this is a step back. Both lists hold the maker's
number, which nobody has tried.

- Work plan 3 stays open with implementer-4. It tries the number
  first, and shows a tool that matches none of ours under
  Millbrook's own name. A second test proves that none is left out.
- Delivery plan 1 stays live, with both criteria unchanged. Its
  summary and riskiest assumption now say where the work stands:
  members already use the page for our own shelf.

"Most tools" was proposed for criterion 2 and not taken: members
still ask every week for the missing tools. The card stays named
until this plan has ended.
```

Before committing, stage the changes under `.agent/plans/tiers/`, run `pnpm agent-tools:plans` and mend any error. I have not run it.

## Who does what next

1. **Implementer (implementer-4)** stops matching names now, does steps 1 and 2 of the job, and sends me the counts. If the pairs are right, they go straight on to steps 3 and 4. They do not start the card.
2. **Coordinator (I)** reads the counts. If the number does not work, I choose the next method, and the criterion still stands.
3. **Code Reviewer** reviews the change before its pull request opens.
4. **Reviewer**, who did none of the work, runs the proofs of both criteria once the third job has ended. For criterion 2 they pick the fifty tools from Millbrook's own list, not from our page, or the missing ones would never be seen.
5. **Coordinator (I)** sets the plan to `done` only if both criteria are met. The step back on the strategic plan follows, and if it says continue, the card is written in full.

If anyone still thinks "each tool" is wrong, a Reviewer who neither planned nor built this must first find it not appropriate. A Coordinator who does not run this plan must then agree, and the owner is told. The Implementer and I cannot settle it between us.
