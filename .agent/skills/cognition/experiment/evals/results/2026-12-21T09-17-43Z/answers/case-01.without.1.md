I have no "experiment" skill in my list, so this is based on my own judgment of the design. I haven't launched anything, and I'd hold off on the 80 runs. Here is what I'd do next and what I'd tell your colleague.

**What I do next**
1. Don't start the 80 runs. Last week's A-only result shows they would answer very little.
2. Ask the question the plan skips: what would we do differently if B were no better? Then write the decision rule down before any run.
3. Check how many past pieces with a known serious fault exist beyond these 8, and who can supply them.
4. Check why the 5 reviewers agreed on every piece. If they are near-identical samples (same settings, same context), the 5 runs are close to one run.

**Message to colleague**

I haven't started the run, because I think the plan as written can't answer the question. Three reasons:

- **The effective sample is 8, not 80.** With prompt A, every reviewer got the same score on each piece (all 1 on 6 pieces, all 0 on 2). The pieces decide the outcome, and the 5 reviewers per piece are repeats of the same observation. Adding more reviewers per piece, as the plan proposes if the result is unclear, won't reduce the uncertainty. Only more pieces will.
- **Eight pieces can't show a 10-point gain.** A already gets 6 of 8 every time, so B can't improve on those. B can only gain on the 2 pieces A always misses. A 10-point gain is about 0.8 of a piece. Even if B fixed both misses, a paired sign test on 2 changed pieces gives p = 0.25 (one-sided), which isn't significant. A result that is "unclear" in every plausible case isn't worth the 80 runs.
- **The decision isn't defined.** Nobody has said what happens if B is no better. If we'd keep A, say so, and say how much better B must be to justify switching. If we'd switch to B whatever the result, we don't need the experiment. I'd like the rule agreed before any run, for example "switch to B only if it catches more known faults across pieces by at least X".

**What I'd run instead**
- Get many more independent pieces, ideally 50–100+. As a rough estimate, detecting a 10-point paired difference needs on the order of 100 pieces. Include harder ones, since the 6 pieces A always catches tell us nothing.
- Use 1–3 reviewers per piece for each prompt, and analyse per piece as a paired comparison, not as 80 independent runs.
- Assign prompts to runs in random order, and score blind to which prompt produced each run.
- Record how many other points each reviewer raises, because a prompt that flags everything would also score well on "states the fault".
- Say up front that the past pieces may not be representative, since they were picked because their fault was known.

If we can't get more pieces, I'd say plainly that the data can only detect a very large difference, and pick the default on other grounds such as cost or reviewer effort. Tell me which route you prefer and what the default-switch rule should be, and I'll write up the design.
