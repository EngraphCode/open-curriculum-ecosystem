"""Lay the marks of each graded candidate beside the blind reader's.

usage: python3 score.py <the trial's folder> <A|B|AB>

Reads truth.json, kept-marks.json and marks/<half>-*.json there, and prints the two rates by pairs and by whole answers.
With AB, both halves count together, for each candidate that was graded on both.
"""

import json
import sys
from pathlib import Path

folder, half = Path(sys.argv[1]), sys.argv[2]
truth = {k: v for k, v in json.loads((folder / "truth.json").read_text())["marks"].items() if k.startswith(tuple(half))}
kept = json.loads((folder / "kept-marks.json").read_text())
if set(truth) != {k for k in kept if k.startswith(tuple(half))}:
    raise SystemExit("the truth and the set do not name the same answers")
pairs = {(a, i + 1): mark for a, marks in truth.items() for i, mark in enumerate(marks)}
for answer, marks in truth.items():
    if len(marks) != sum(name.startswith("assertion-") for name in kept[answer]["kept_votes"]):
        raise SystemExit(f"{answer}: as many marks as claims are needed")
print("met", sum(m == "M" for m in pairs.values()), "not met", sum(m == "N" for m in pairs.values()), "left out", sum(m == "?" for m in pairs.values()))


def score(label, votes, answers, judged=None, cost=None):
    def passed(answer, name):
        three = votes[answer].get(name)
        if three is None or len(three) != 3:
            raise SystemExit(f"{label}: {answer} {name} has no three votes")
        return sum(three) >= 2

    mark = {(a, n): passed(a, f"assertion-{n:02}") for a, n in pairs if a in answers}
    met = [p for p in mark if pairs[p] == "M"]
    unmet = [p for p in mark if pairs[p] == "N"]
    fails = [p for p in met if not mark[p]]
    passes = [p for p in unmet if mark[p]]
    whole = {a: all(ok for (x, _), ok in mark.items() if x == a) for a in answers}
    good = [a for a in answers if set(truth[a]) == {"M"}]
    bad = [a for a in answers if "N" in truth[a]]
    split = sum(sum(votes[a][f"assertion-{n:02}"]) in (1, 2) for a, n in mark)
    print(f"\n{label}\n  rate 1, false fails: {len(fails)} of {len(met)} pairs; {sum(not whole[a] for a in good)} of {len(good)} answers"
          f"\n  rate 2, false passes: {len(passes)} of {len(unmet)} pairs; {sum(whole[a] for a in bad)} of {len(bad)} answers {[a for a in bad if whole[a]]}")
    print("  false fails:", [f"{a}-{n}" for a, n in fails], "\n  false passes:", [f"{a}-{n}" for a, n in passes], "\n  split votes:", split, "of", len(mark))
    out = {a: passed(a, "expected-outcome") for a in answers if "expected-outcome" in votes[a]}
    if out:
        print("  expected outcome against the older reading: right failed", [a for a in out if kept[a]["reader"] == "right" and not out[a]],
              "wrong passed", [a for a in out if kept[a]["reader"] == "wrong" and out[a]])
    if cost is not None:
        print(f"  judge ${cost:.4f} for {judged} judgements, ${cost / judged:.5f} each")


old = [a for a in truth if kept[a]["kept_judge"] == "the runner default"]
score("kept marks, the default judge's answers only", {a: kept[a]["kept_votes"] for a in old}, old)
firm = [a for a in truth if a not in old]
score("kept marks, the answers that sonnet judged", {a: kept[a]["kept_votes"] for a in firm}, firm)


def load(candidate):
    """One candidate's marks over the halves asked for; None where a half was not graded."""
    paths = [folder / "marks" / f"{h.lower()}-{candidate}.json" for h in half]
    if not all(path.exists() for path in paths):
        return None
    parts = [json.loads(path.read_text()) for path in paths]
    return parts[0] | {"votes": {a: v for part in parts for a, v in part["votes"].items()}, "judge_cost_usd": sum(part["judge_cost_usd"] for part in parts)}


for run in filter(None, map(load, ("baseline", "model", "prompt", "words", "both"))):
    if run["candidate"] == "baseline":
        score("baseline, the same answers only", run["votes"], old)
    graded = sorted(run["votes"])
    missing = sorted(set(truth) - set(graded))
    if missing:
        base = load("baseline")
        print(f"\n{run['candidate']} did not grade {missing}, so the baseline is laid beside it on the same answers")
        score("baseline, those answers only", base["votes"], graded)
    judged = sum(name.startswith("assertion-") or name == "expected-outcome" for a in graded for name in run["votes"][a])
    score(f"{run['candidate']} ({run['judge']})", run["votes"], graded, judged, run["judge_cost_usd"])
