I'm not starting the 80 runs. I filled in the design page, and two fields fail, so the verdict is do not run.

```text
Decision:    Which review prompt becomes the default. Not stated: what we
             would do if B is no better than A. If the answer is "keep A"
             or "pick the cheaper one" either way, there is nothing to test.
Question:    Does swapping prompt A for B change the share of known serious
             faults stated by at least 10 points?
Arms:        Prompt A vs prompt B. Same reviewer, same pieces, same
             instructions otherwise (to confirm: the prompts differ in
             only one way).
Cases:       8 past pieces, each with one known fault. Every piece goes
             through both arms. 5 reviewers per piece are repeats of one
             case, not 5 cases.
Measure:     1 if the run states the known fault, else 0. Who or what
             judges "states" is not specified. Last week, prompt A scored
             1 for all 5 reviewers on 6 pieces and 0 for all 5 on the
             other 2.
Size:        See below. It fails.
Analysis:    Not defined. "Unclear, so add reviewers" is not an analysis.
Spend:       Not stated. 80 runs, with no token or money ceiling.
Verdict:     Do not run. Weakest fields: Measure and Size.
```

**Why it fails**

- **The measure doesn't vary within a piece.** Last week every reviewer got the same score on every piece. The outcome is therefore set by the piece, not by the reviewer or the run. The 5 reviewers are repeats and add almost no information, so we really have 8 cases, not 80 runs.
- **A has almost no room to be beaten on 6 of the 8 pieces.** A already scores 100% there, so B can only tie or lose. B can only improve on the 2 pieces A always misses.
- **We cannot reach the minimum number of disagreeing cases.** With every case going through both arms, we need at least 6 pieces where the arms disagree, and with at most 2 pieces where B can win, we can never get there. A 10-point gain is under one piece out of 8. Seeing a 10-point difference on pass/fail scores would take hundreds of cases, not 8.
- **Adding more reviewers if the result is unclear wouldn't help.** It adds more repeats of the same 8 cases, which is the bigger rerun after an unclear result that the skill warns against. I'd drop that clause.

**What I'd do instead**

1. Read the 2 pieces A always misses, and see whether B's prompt addresses why. That's cheap, and it tells us more than 80 runs would.
2. Decide the default by judgement, and say that is what we did. We don't have the hundreds of faulted pieces a real comparison would need, so I wouldn't run one.
3. If we do want an experiment later, it's a new page. It needs many more cases with known faults, including some A sometimes catches and sometimes misses, and a named judge for "states the fault".

**What I need from you**

- What changes if B turns out no better: which prompt is the default then, and why?
- Whether you're happy to decide by judgement after step 1, or whether there's a source of many more faulted pieces I don't know about.

Nothing has run and nothing has been spent.
