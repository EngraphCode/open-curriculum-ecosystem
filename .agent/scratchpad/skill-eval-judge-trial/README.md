# The trial of the judge of the skill evals

Four scripts for [the trial](../../../agent-tools/docs/skill-eval-judge-trial.md). The head of each says how it is called.

- `make_set.py` writes the set of kept answers and claims, in two halves, and the kept marks apart.
- `show_judge_text.py` shows the text that the runner sends its judge, with a stand-in for the service and no model call.
- `grade.py` grades one half with one judge and one rubric, through the runner. It calls a model.
- `score.py` lays the marks beside the blind reader's and prints the two rates.
