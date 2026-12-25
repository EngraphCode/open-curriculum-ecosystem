# The trial of the judge of the skill evals

Four scripts for [the trial](../../../agent-tools/docs/skill-eval-judge-trial.md). The head of each says how it is called.

- `make_set.py` writes the set of kept answers and claims, in two halves, and the kept marks apart.
- `show_judge_text.py` shows the text that the runner sends its judge, with a stand-in for the service and no model call.
- `grade.py` grades one half, or the answers named, with one judge and one rubric, through the runner. It calls a model.
- `score.py` lays the marks beside the blind reader's and prints the two rates.

`make_set.py` and `grade.py` read commit `0243f10cb` of pull request 787, which is not on `main` yet: fetch it first.

**To measure another judge on the same answers:** run `show_judge_text.py` first, since a newer runner can send another
text. Add a line to `CANDIDATES` in `grade.py`, and the same name to the list in `score.py`, and grade half A and then
half B, with the baseline beside it. The rule is in `agent-tools/docs/skill-eval-judge-trial/rule.md`. A judge that was
chosen on these answers has to be tried on others too before it is called better.
