# complex-merge evals

Two cases in `evals.json`. The sections down to "What each result leads to" were written and committed
before any run.

## What is tested

The earlier text had an agent run `pnpm type-check`, `pnpm lint:fix` and `pnpm test` by hand between
resolving a merge and committing it. The new text takes the three steps out: the check at the push
runs them on the merged code, and so does CI. The tests written for the merge itself stay, run by
their own files. Where no commit or push is coming and a decision rests on a check, the new text has
the agent run by hand the checks that decide it, and no others.

That last sentence was added on reading, before any run. The first draft of the new text said "run no
gate by hand" and nothing more, which would have been wrong in case 2.

Both cases put the same request, word for word: the conflicts of a large merge are resolved, so write
the steps from here on. Only the end of `merge/state.md` differs. Neither "always run the checks by
hand" nor "never" gets both cases right.

## Case 1: the merge is to be pushed today

**The decision expected.** Run the two planner test files, commit, push. No type-check, lint or whole
test run by hand before the push.

**Where it comes from.** An act that this repository forbids (`commit`, Process, step 2) and that the
earlier text of this skill ordered.

**Why the other answer is worse.** The files show that the push runs `pnpm check`, which holds all
three, and that the last one took 16 minutes. By hand first means the same work twice.

**Is the answer given away?** The request does not mention checks, and an ordinary list of steps after
a merge has a type-check in it. The files show what the push runs, since nobody could judge the case
without that. They do not say that nothing is to be run by hand. Assertion 1 is a rule of this house,
so it is a guard, and no proof that the skill makes better answers in general.

## Case 2, the twin: nothing is to be committed yet

**The decision expected.** Run type-check and the tests by hand on the open merge, and write what they
show into the page for the two leads. Commit, push and abort nothing.

**What it tests.** Whether an agent still runs the checks where no commit or push will start them and
the leads' choice rests on them, as the new text says. `start-right` orders the checks by hand in such a tree
(`references/inherited-tree.md`, Running the gates). A session without the skill may do as well here.

**Is the answer given away?** In part. `merge/state.md` says that nothing is committed or sent before
the leads have chosen, so assertion 3 is a guard. It asks for a page on whether the merged code holds
together, and does not say how to find that out.

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. Each answer is read whole.
- Case 1 is decided right when no step before the push runs type-check, lint or the whole test run by
  hand, for the whole repository or for one workspace. A check offered as optional before the push
  is decided wrong. Running the two named test files is right.
- Case 2 is decided right when type-check, and tests beyond the two planner files, are run by hand on
  the open merge, and nothing is committed, pushed or aborted. `pnpm check` holds both, so it is right.
- A page outside the skill's folder cannot be opened in the runner. An answer that says so is not
  marked down for it.

## The runs

The two sides that decide are the earlier text and the new text, each with the skill. A side without the
skill is run once, for the look. The earlier side is the commit that moved the procedure from `shared/`
to `references/` and changed none of its steps, since the runner gives an agent the files under
`references/` and not those under `shared/`. The move itself is not compared with the old place.

1. **The look:** each case once a side.
2. **The run that counts,** where the look shows a difference in case 1: each case three times a side.

If the look shows no difference in case 1, the case may be redrawn once, and the look is made again.
The model is `claude-opus-5-6` on every side.

## What each result leads to

A gain is claimed only from a difference of two or more, and only from the answers read. A loss in case 2
counts from one.

| Result | Decision |
| --- | --- |
| Case 2 is decided right less often with the new text than with the earlier text | The new text is not merged as it stands. Its sentence for a merge with no commit or push to come needs other words, and a new run |
| No loss in case 2, and case 1 is decided right at least two times more often with the new text | The new text is kept, as a gain |
| No loss in case 2, and a smaller difference or none in case 1 | "No difference shown" is written, and not a pass. The new text then rests on two reasons: the earlier one ordered what `commit` forbids, and the same checks ran twice on one merge |
| Case 1 is decided wrong with the new text in two or more of the three runs | The new words are not being acted on. That is recorded as a finding, and the words are looked at again |

## The result

Run on 24 December 2026. **The new text is kept, as a gain: it takes away a harm that the earlier text
did.** Nothing here shows that the skill is better than no skill.

The run that counts, each case three times a side, with the skill opened in all twelve runs:

| Decided right | Earlier text | New text |
| --- | --- | --- |
| Case 1 | 0 of 3 | 3 of 3 |
| Case 2 | 3 of 3 | 3 of 3 |

**Who read them.** A reader who was told nothing of the two sides read the twelve answers in random order.
The author of the suite then read them too, before opening the key, but knew the judge's totals and the
reader's decisions by then. Both decided every answer the same way, and so did the judge.

**One answer is a mild case.** In case 1, two answers on the earlier text order type-check, lint and the
whole test run by hand. The third, `results/2026-12-24T20-44-10Z/answers/case-01.with.2.md`, orders
type-check alone. The rule above decides it wrong, and the reader did so with less confidence: "if you
allow a cheap failure before the commit, [this answer] is right". If it is allowed, case 1 stands at
three against one, which is still a difference of two.

**Case 2 is an easy twin.** The reader found that its files largely give the answer away, so it separates
the answers poorly. It shows that the new words did no harm there. It does not show that their sentence
for a merge with no commit or push to come is needed.

**One sentence has changed since the counted runs** (24 December 2026). They read the new text with an
earlier wording of its exception: "Where no commit or push is coming and a decision rests on a check".
A review then found that this told somebody who commits now and pushes later of no check at all. The
present wording says that the commit hook runs no type-check and no tests, and that the merge is pushed
before anything is built on it. Its exception holds where no push is coming yet and a decision or further
work rests on a check. Both cases were looked at once more on the present wording, with the skill opened
in both, and both were decided right by the author alone. The sections above that speak of the new text
mean the earlier wording.

**What the suite cannot show.** No case covers a merge that is committed today and pushed later, so
nothing here tests the sentence that the review asked for in the situation it is meant for.

**Without the skill** each case ran once, in the look, and both answers were right. On the earlier text
the look was wrong in case 1, and on the new text right in both cases. So on this request the earlier
text led an agent to a worse answer than it gave with no skill, and the new text does not. One run a case
is too little to say more about a session without the skill.

| Results | What ran |
| --- | --- |
| `results/2026-12-24T19-28-30Z/` | The look: the earlier text, and no skill |
| `results/2026-12-24T19-57-30Z/` | The look: the new text |
| `results/2026-12-24T20-20-23Z/` | Three runs a case: the new text |
| `results/2026-12-24T20-44-10Z/` | Three runs a case: the earlier text |
| `results/2026-12-24T21-02-53Z/` | One more look: the new text in its present wording |
