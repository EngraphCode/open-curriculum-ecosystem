# How a plan opens: cases 9 to 11

Three cases, kept apart from [the suite of the skill](../README.md), test how a plan opens. They run in
two steps: the runner has a session write a plan, then a stranger, a second session, reads the top of it
alone and says what will change, why it matters and how it will be done.

**Run cases 9 to 11 again when you change what the skill or a template says about a plan's title or
first paragraph.** The runner's own grade of them says only that a file was written. The strangers'
answers are the result.

## How to run them

The strangers need a step of their own because the runner cannot hand one session's answer to another.
Step 2 writes 18 plans, nine a side, and with the strangers the whole cost 5.84 US dollars in the run
kept here.

1. Commit your change, with its adapters rendered. Make a second worktree at the commit before it, one
   that you will throw away, and run `pnpm install` there: `git worktree add --detach <before> <commit>`.
2. The runner reads only `evals/evals.json`, so in both worktrees copy this folder's `evals.json` over it.
   Never commit that copy: put the skill's own suite back afterwards. Then, in `<before>` first and in
   your own worktree second, run this:

   ```bash
   pnpm agent-tools:skill-evals run --skill .agent/skills/planning/plan --host-skill oak-plan \
     --suite cases --ablation none --runs 3 --max-turns 30 --model opus --max-cost-usd 10
   ```

3. In your own worktree, cut out the openings. Each side has one answers folder:

   ```bash
   python3 .agent/skills/planning/plan/evals/openings/make_strangers.py \
     --with-change <your answers folder> --without-change <the answers folder in before> \
     --worktree <before>
   ```

4. In `<before>`, let the strangers read them, by the command that the script prints. Each run fails its
   `skill-fired` check, as it should: the placeholder skill, `cold-reader`, is there only to let the run
   start.
5. Read the strangers' answers against `stranger-key.json` by the rule below, and write each
   verdict down. Only then open `map.json`, beside the strangers' `evals.json`, to see the sides.
6. Write keep, change or restore for each kind of plan. Keep the answers and manifests under `evals/results/`,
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
| [`2026-12-24T11-05-12Z`](../results/2026-12-24T11-05-12Z/manifest.json) | The plans written without the change |
| [`2026-12-24T11-05-13Z`](../results/2026-12-24T11-05-13Z/manifest.json) | The plans written with it |
| [`2026-12-24T11-09-32Z`](../results/2026-12-24T11-09-32Z/manifest.json) | The strangers' answers, the openings they saw (`evals.json`) and the sides (`map.json`) |

**The key was mended after the run.** For case 9 its assertions took any one of three reasons as the why,
while its `expected_output` asked for one of them. The judge therefore failed two answers as a whole though
it passed each of their assertions. The `expected_output` in `stranger-key.json` now says what the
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

## Why these cases stand apart, and are a placeholder

`standing` covers a whole suite, and these three do not meet
[the test of a real one](../../../../skill-canonical-template.md#the-test-of-a-real-suite):

- The runner's own grade says only that a file was written. The result comes from the second step.
- The keys of cases 9 and 11 were mended after their run, so their two texts have not yet stood together
  through one.

In the skill's own `evals.json` they would make that suite a placeholder too.
