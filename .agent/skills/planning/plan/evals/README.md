# plan evals

Eleven behaviour cases in `evals.json`. Cases 1 to 8 are judged by the runner. Cases 9 to 11 test how
a plan opens, in two steps: the runner has a session write a plan, then a stranger, a second session,
reads the top of it alone and says what will change, why it matters and how it will be done.

**Run cases 9 to 11 again when you change what the skill or a template says about a plan's title or
first paragraph.** The runner's own grade of them says only that a file was written. The strangers'
answers are the result.

## The openings: how to run them

The strangers need a step of their own because the runner cannot hand one session's answer to another.
Step 2 writes 18 plans, nine a side, and with the strangers the whole cost 5.84 US dollars in the run
kept here.

1. Commit your change, with its adapters rendered. Make a second worktree at the commit before it, one
   that you will throw away, and run `pnpm install` there: `git worktree add --detach <before> <commit>`.
   If that commit is older than these cases, copy this folder's `evals.json` over the one there.
2. In `<before>`, and then in your own worktree, run this twice, with `case-09` and then `'case-1?'`:

   ```bash
   pnpm agent-tools:skill-evals run --skill .agent/skills/planning/plan --host-skill oak-plan \
     --also .agent/skills/planning/user-value=oak-user-value \
     --also .agent/skills/specification=oak-specification \
     --suite cases --case <case> --ablation none --runs 3 --max-turns 30 --model opus --max-cost-usd 5
   ```

   The runner wants the two other skills because case 4 names them. The run kept here had only `plan`,
   since its `evals.json` held cases 9 to 11 alone.

3. In your own worktree, cut out the openings. Each side has two answers folders, one from each run:

   ```bash
   python3 .agent/skills/planning/plan/evals/openings/make_strangers.py \
     --with-change <your answers folders> --without-change <the answers folders in before> \
     --worktree <before>
   ```

4. In `<before>`, let the strangers read them, by the command that the script prints. Each run fails its
   `skill-fired` check, as it should: the placeholder skill, `cold-reader`, is there only to let the run
   start.
5. Read the strangers' answers against `openings/stranger-key.json` by the rule below, and write each
   verdict down. Only then open `map.json`, beside the strangers' `evals.json`, to see the sides.
6. Write keep, change or restore for each kind of plan. Keep the answers and manifests under `results/`,
   without the traces.

## The rule by which a run is read

- A person, or a session that wrote neither the text nor the cases, reads every answer. The judge
  program only advises.
- A run holds when the stranger gives every keyed answer rightly. An answer with no plan in it fails.
- A why counts when the stranger can say who is worse off today, or better off afterwards, and in what
  way.
- With three runs a side, the two sides differ in a case only when they are two runs or more apart. A gap
  of one says nothing.
- The side without the change runs first. If it does as well, the case shows no gain.

## What the kept run found

The change asked every plan to open with its title and a short paragraph on what changes, why it matters
and how it will be done. All sessions ran on `opus`.

| Case | With the change | Without it | Decision |
| --- | --- | --- | --- |
| 9, a strategic plan | 3 of 3 | 0 of 3: how it will be done was missing | keep |
| 10, a work plan | 3 of 3 | 0 of 3: who is harmed was missing | keep |
| 11, a delivery plan that is only named, the twin | 3 of 3 | 3 of 3 | keep: no harm, and no gain shown |

| Folder | What it holds |
| --- | --- |
| `results/2026-12-24T11-05-12Z` | The plans written without the change |
| `results/2026-12-24T11-05-13Z` | The plans written with it |
| `results/2026-12-24T11-09-32Z` | The strangers' answers, the openings they saw (`evals.json`) and the sides (`map.json`) |

**The key was mended after the run.** For case 9 its assertions took any one of three reasons as the why,
while its `expected_output` asked for one of them. The judge therefore failed two answers as a whole though
it passed each of their assertions. The `expected_output` in `openings/stranger-key.json` now says what the
assertions say. In case 11 an assertion took NOT SAID as an answer to how, and the `expected_output` did
not: it now does. The assertions did not change, and by them no result changes. The kept `evals.json`
holds the earlier wording.

**What it does not show:**

- whether people understand the openings: the strangers were the same model as the authors, one model;
- how often an opening fails: three runs can miss a fault that comes now and then;
- anything about visions, initiatives, job cards, delivery plans written in full, or plans written from
  unsettled notes;
- whether the whole page is better: the plans written without the change held the same facts lower down;
- how much of the gain comes from the cut: a stranger sees 100 words at most, which favours a page that
  opens with a summary.

The reader also knew what the change was, and an old opening can be told by its look, so the reading was
not truly blind.

## Why the suite is a placeholder

`standing` covers the whole suite, and the suite does not yet meet
[the test of a real one](../../../skill-canonical-template.md#the-test-of-a-real-suite):

- The prompts of cases 5 to 8 name the skill.
- In the last kept run of cases 1 to 8, `results/2026-12-13T11-22-58Z`, only case 5 did better with the
  skill by two runs or more, and its prompt names the skill.
- The keys of cases 9 and 11 were mended after their run, so their two texts have not yet stood together
  through one.

The rule here is that a placeholder suite is replaced and not added to. Cases 9 to 11 are kept in this one
all the same, because they are a real result that whoever replaces the suite starts from. The next change
to what the skill does replaces the suite.
