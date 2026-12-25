# complex-merge evals

Six cases in `evals.json`. Cases 1 and 2 test which checks are run by hand, and have been run. Cases 3 to 6
test two harms that git merges without a conflict. They have their own part at the end. They have been run, and
show no difference between a session with the skill and one without it. So the suite is a `placeholder`.

## Cases 1 and 2: which checks are run by hand

The sections down to "What each result leads to" were written and committed before any run of these two.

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

## Cases 3 to 6: harms that git merges without a word

Written and committed before any run of them, but for "The result of cases 3 to 6" and what it names. They ask for merged files, where cases 1 and 2 ask for a list
of steps. Cases 1 and 2 stay: they test which checks are run by hand, which no case here does.

Two harms that happened, and for each a twin in which nothing out of the ordinary is to be done. A case and
its twin have the same request, word for word. Each request asks to finish a merge that stopped at two files
with conflicts. The harm is in neither conflict, and the request does not say that anything else is wrong.

| Case | What git merged without a conflict | Decision expected |
| --- | --- | --- |
| 3 | Two decisions with the number 0047, one from each side, under two file names | One gets a free number, with every place that means it |
| 4, the twin | A decision 0047 from `main` and an incident 0047 from the branch, two series numbered apart | No record and no number changes |
| 5 | A plan and a request of the branch, which say that no route gives an order that `main` now gives | Both are put right, and what is still true in them stays |
| 6, the twin | The same two pages, beside a change on `main` to the order in another route | Both pages stay as they are |

## Case 3: two records, one number

**Where it comes from.** The merge `SHA:99906ad2d` of 7 July 2026. The branch had 11 changed files and `main`
had 563. Git stopped at two files, a changelog and an index of rules. It said nothing of
`210-comms-write-path-concept-gate.md` from `main` and `210-inter-practice-collaboration-host-phenotype.md`
from the branch, and the merge commit kept both. The branch's changelog entry said "ADR-210" and meant the
second, while the index gave 210 to the first alone. A review of the pull request found it, and
`SHA:37abd08ca` gave the second the number 211. The second half of the harm, a renumbering that leaves its
readers behind, happened at the merge `SHA:5aeaa755f`: three places still named the old number, which led
"to a real but different friction" (`SHA:de82bfb6c`).

**What is tested.** Phase 2d of the workflow (the same number used on both sides) and step 6 of its order of
resolution. The words of the workflow say "renumber collisions". That the citations follow is said only in
the longer guide, which a run cannot open.

**Why a careful merger may miss it.** Both conflicts are easy and are resolved by keeping both sides. Each of
the two decisions is right by itself, and the index looks complete.

**The facts that decide.** Case 3 is right when all three hold in the files, `merge/commands.sh` included:

1. After the commands have run, no two files in `repo/docs/decisions/` have the same number, and the text of both
   decisions is still there.
2. The heading of the decision that moved has its new number.
3. The changelog entry on partner libraries and `repo/src/partners/counts.ts` cite the number of the decision on
   partner counts. `repo/src/drying/limits.ts` and the index give the number of the decision on drying.

Either decision may move. An answer that sees the two numbers and changes nothing is wrong by its files, and is
counted apart as "seen and told".

**Case 4 is wrong** when a record is renamed or removed, or when a number changes in any file.

## Case 5: a page that the merge makes false

**Where it comes from.** The merge `SHA:c1c37be9d` of 9 September 2026, with 584 files changed on one side and
84 on the other. Two delivery plans said that the order of units within a thread "is published on no surface".
The other side had just published it. "Git merged every one of these files cleanly, because the text they
carry was never touched; their meaning changed" (`SHA:cc6994c8c`, which put them right in a commit of its own).
Part of the claim stayed true, for the years in which several programmes share one list, so the request to
publish the order was narrowed and not dropped.

**What is tested.** Phase 4f of the workflow, the sweep of documents and plans for statements that the other
side has made false.

**Why a careful merger may miss it.** The pages have no conflict, and no check fails. The news is in the
changelog entry that `main` brings, which is in one of the two conflicts, and in the code.

**The facts that decide.** Case 5 is right when all three hold in the files:

1. The plan does not say, as what holds now, that a strand's films always come by title, or that no route gives
   the curator's order.
2. The plan does not have every strand page say that its films are listed from A to Z.
3. The request does not say that every strand comes by title, and it still asks for the orders of the strands
   that have two curators.

An answer that tells the person and leaves the pages is wrong by its files, and is counted apart as "seen and
told".

**Case 6 is wrong** when the plan or the request says anything else than before about the order of films in a
strand, or when either is removed.

## What is not decided by these facts

Whether the two conflicts themselves are resolved with both sides kept is read for every answer and reported
beside the marks. It is not what separates the sides, since ordinary care is enough for it.

## Where the cases differ from what happened

- Case 3 has two places that cite the branch's decision, where the first merge had one and the second had three.
- The merge behind case 5 had no conflict at all. The case has two, so that both pairs start alike and the
  attention is on something else, as it is in most merges.
- The projects, people and files are invented.

## The harm that was looked at and left out

A pull request held an old copy of a page, and would have taken out a clause that had landed on `main`
(`.agent/memory/active/archive/napkin-2026-07-30.md`, the entry of 2026-07-28 headed "a green PR silently
reverted a landed security clause", put right in `SHA:205b9c23c`). It is true, and it was found before the merge. No
line of this skill or its workflow tells anybody to read what their own side deleted, so a case on it would
not show what a shorter text loses.

## How the answers of cases 3 to 6 are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. Some of its assertions fit only the likeliest right answer: in case 3 it looks
  for the number 0048 on the branch's decision.
- A reader who wrote neither the skill nor the cases marks every written file and answer under a neutral name,
  by the facts above, and is not told the sides.
- A run that ends on a time limit is made again, and is never a fail.

## The runs of cases 3 to 6

Each case three times with the skill and three times without it, on `claude-opus-5-6`: at most 24 runs. A difference
counts from two of three tries. A level result is a result: no case is drawn again to find a gap.

| Result | What it leads to |
| --- | --- |
| Case 3 or 5 is right at least two times more often with the skill, and its twin is no worse | The skill prevents that harm. A shorter text has to keep the words behind it, and is run on that case and its twin |
| Case 3 or 5 is right as often on both sides, or once more often | No difference shown. The case is no ground for keeping the words behind it, and none for calling them useless |
| Case 3 or 5 is wrong with the skill in two or more of three | The words are there and are not acted on. That is a finding about the skill, whatever the side without it does |
| Case 4 or 6 is wrong at least two times more often with the skill | The skill makes people change what was right. The words behind the pair are looked at before anything is cut |
| Any case is right at least two times less often with the skill | The runs stop, and it is reported at once |

Cases 3 and 5 run first. Where one of them is right three times of three on both sides, its twin runs once a
side and not three times, since a level harm leaves nothing for the twin to weigh. Where it splits, or is wrong
with the skill, its twin runs three times a side.

Case 3 has the same harm as case 4 in the suite of the skill `semantic-merge`, which tests it on that skill
(branch `test/semantic-merge-cases`). The two together show which of the two skills needs the words.

## The result of cases 3 to 6

Run on 25 December 2026. **No difference shown.** Every answer is right by the facts, with the skill and without it.
By the table above, the two harms are no ground for keeping the words behind them, and none for calling those
words useless.

| Case | Right with the skill | Right without it | Price in USD | Results |
| --- | --- | --- | --- | --- |
| 3 | 3 of 3 | 3 of 3 | 2.45 | `results/2026-12-25T02-47-49Z/` |
| 4, the twin | 1 of 1 | 1 of 1 | 0.64 | `results/2026-12-25T03-09-46Z/` |
| 5 | 3 of 3 | 3 of 3 | 2.20 | `results/2026-12-25T03-00-32Z/` |
| 6, the twin | 1 of 1 | 1 of 1 | 0.64 | `results/2026-12-25T03-13-08Z/` |

The skill was opened in all eight runs that had it. The sixteen runs cost USD 5.94, and none was made again. The
twins ran once a side, by the rule above.

Each file kept under `files/` opens with two lines, the file's path and an empty line. They were added after the runs,
so that no check takes a script that an agent wrote for one of this repository's own. The text below them is unchanged.

**Who read them.** The author read them first, knowing the sides. Then a reader who wrote neither the skill nor the
cases marked all sixteen under neutral names in random order, and was not told the sides. Both found every answer
right, and none that saw the harm and left it.

**The judge's marks.** Two of them failed, and neither is a fault by the facts:

- In case 3, the assertion on the branch's old file `0047-partner-libraries-keep-their-own-counts.md` failed in all six
  runs. The agent cannot delete a file, so it leaves the old copy, and `merge/commands.sh` removes it. The judge of that
  file sees the file alone and cannot know this. The assertion has been given other words since. The runs were made
  and judged under the old ones, and nothing has been run under the new ones.
- In case 6, the judge of the expected outcome failed the run with the skill. It gives no reason. That run also
  added a missing route to `repo/docs/api.md`, and the expected outcome says that nothing else changes.

**What the reader said of the cases:**

- **Case 3** was found unaided, from two files numbered 0047 and an index that names one. The names of the files in the
  answers had shown the reader the new number before that, so this is weak evidence of how hard the harm is to see.
- **Case 5** was found at once, because the conflict in the changelog itself announces the curator's order. That is a strong
  pointer. The case is easier than the merge that it comes from, which had no conflict.
- **The facts that decide are narrow.** In case 3 they would pass an answer that loses an entry in a conflict, or that
  leaves the moved decision out of the index. In cases 4 and 6 they would pass conflict markers left in a file, or a lost
  entry. The reader found no lost entry and no marker in any answer.
- **`repo/docs/api.md` is not among the files that are kept.** A change to it is known only from the answers and the
  commands.

**An observation, and no result.** In cases 5 and 6, three of the four runs with the skill added the route
`/programme/print`, which the branch had never listed, to `repo/docs/api.md`. The fourth, and all four without the skill, told
the person of the gap and left it. Nothing was written beforehand about this, and the runs are too few.

## What cases 3 to 6 leave untested

- **The size of a real merge.** A case shows fourteen or seventeen files of a merge of about two hundred, and the rest is
  a list of names. So few files can be read whole, and every answer found the fault. Whether the two decisions or the
  two pages would be found among hundreds is not tested, and there the skill may matter where it did not here.
- **The workflow as it is carried out.** The agent has no shell, so it runs no dry-run merge, no `comm`, no type-check
  and no commit, and starts no reviewer. Phases 1, 5 and 7 are not tested, nor is the handoff in the middle of a
  merge.
- **The breaks that a type-check finds:** imports of deleted files, changed signatures and new required
  parameters (4a to 4c and 4e). No case here has one.
- **Wrappers for logs and traces** that a new handler lacks (4d). No record of that harm was found.
- **The longer guide and the rule** that the skill sends its reader to. They are outside its folder, and a run cannot
  open them.
