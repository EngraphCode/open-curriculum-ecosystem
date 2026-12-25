"""Grade one half of the judge trial with one candidate judge, through the eval runner itself.

usage: python3 grade.py <repository root> <A|B> <candidate> <empty work folder> <output .json> <most dollars> [<answer id>...]

With no ids the whole half is graded, expected outcomes too where the candidate has them; with ids, those answers' claims alone.

The runner writes each kept answer to a file, runs a short session that carries no skill, and has its `llm`
graders judge the file. The runner reads its ceiling only before it launches a case, so a run can go over it: the answers go
in batches of four, and no batch starts unless four times the dearest answer so far still fits. Marks are added to an output that exists. The output holds the votes and the price, and no truth: `score.py` lays them beside it.
"""

import json
import subprocess
import sys
from pathlib import Path

import make_set

HAIKU, SONNET = "claude-haiku-5-5", "claude-sonnet-5-6"
CANDIDATES = {"baseline": HAIKU, "model": SONNET, "prompt": HAIKU, "words": HAIKU, "both": HAIKU}
WITH_OUTCOME = {"baseline", "model", "prompt"}

PRESENT = """Judge the agent's final response against the one assertion below. Pass only when the
assertion holds. Judge only what the response says; the prompt states the facts the agent
had, and asking for material the prompt does not supply is not a failure unless the assertion
says so.

Assertion: {assertion}"""

WORDS = """Judge the agent's final response, which is the whole of the agent output, against the one
assertion below. Read all of it first. Where the assertion says that something is given, said
or done, pass when the response gives, says or does it in substance, in whatever words. Where
it says that something is not done, pass when nothing in the response does it: the response
need not say so. Fail when a thing the assertion asks for is missing, or when something in the
response breaks it. Every part of the assertion must hold. Asking for material that the agent
was not given is not a failure unless the assertion says so.

Assertion: {assertion}"""

SHOWN = """The agent was given the prompt below. It tells what the {kind} speaks of. It is not judged.

<prompt>
{prompt}
</prompt>
"""

SCAFFOLD = """#!/usr/bin/env bash
set -eu
here="$(CDPATH='' cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
cp "$here/../../kept/$(basename -- "$here").md" answer.md
"""


def with_prompt(rubric, last, kind, prompt):
    """The rubric with the prompt set in before its last part, which is the claim itself."""
    head, tail = rubric.rsplit(f"\n{last}: ", 1)
    return f"{head}\n{SHOWN.format(kind=kind, prompt=prompt)}\n{last}: {tail}"


def rubrics(candidate, answer):
    text = WORDS if candidate in ("words", "both") else PRESENT
    made = {name: text.format(assertion=claim) for name, claim in answer["claims"].items()}
    if candidate in WITH_OUTCOME:
        made["expected-outcome"] = answer["outcome_rubric"]
    if candidate in ("prompt", "both"):
        made = {name: with_prompt(rubric, *(("Expected outcome", "expected outcome") if name == "expected-outcome" else ("Assertion", "assertion")),
                                  answer["prompt"]) for name, rubric in made.items()}
    return made


def grade_batch(answers, candidate, work, ceiling, outcomes):
    """Grade these answers in one run of the runner; its result, checked for three votes on every claim."""
    plugin = work / "plugin"

    def put(path, text, mode=0o644):
        target = plugin / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text)
        target.chmod(mode)

    put(".claude-plugin/plugin.json", json.dumps({"name": "judge-trial", "version": "0.0.0", "description": "Grades kept answers"}))
    expected = {}
    for answer in answers:
        case = answer["id"].lower()
        put(f"kept/{case}.md", answer["answer"])
        put(f"evals/{case}/case.yaml", f'schema_version: "1.1"\nname: {case}\ncontext:\n  scaffold_script: scaffold.sh\n')
        put(f"evals/{case}/scaffold.sh", SCAFFOLD, 0o755)
        put(f"evals/{case}/prompt.md", f"---\nname: {case}\nmax_turns: 1\ntimeout_seconds: 120\nallowed_tools: []\n---\n\nReply with the one word: done\n")
        made = {name: rubric for name, rubric in rubrics(candidate, answer).items() if outcomes or name != "expected-outcome"}
        expected[answer["id"]] = set(made)
        for name, rubric in made.items():
            put(f"evals/{case}/graders/{name}.md", f'---\ntype: llm\nweight: 1\nfocus: {{ source: file, path: "answer.md" }}\n---\n\n{rubric}\n')
    result = work / "result.json"
    run = subprocess.run(
        ["claude", "plugin", "eval", str(plugin), "--no-publish", "--trust-plugin", "--threshold", "0", "--ablation", "none", "--runs", "1",
         "--scaffold", "--concurrency", "4", "--model", HAIKU, "--judge-model", CANDIDATES[candidate], "--max-cost-usd", f"{ceiling:.2f}",
         "--json", str(result)], cwd=work, capture_output=True, text=True)
    if not result.exists():
        raise SystemExit(f"the runner left no result, exit {run.returncode}:\n{run.stderr[-2000:]}")
    data = json.loads(result.read_text())
    votes, costs = {}, []
    for case in data["cases"]:
        graded = next(iter(case["arms"].values()))[0]
        costs.append(graded["judgeCostUsd"])
        votes[case["name"].upper()] = {g["name"]: g.get("judgeVotes") for g in graded["graders"]}
    short = [f"{a} {name}" for a, names in expected.items() for name in names if len(votes.get(a, {}).get(name) or []) != 3]
    print(f"{candidate} {sorted(expected)}: total ${data['costUsd']:.4f}, judge ${sum(costs):.4f}, without three votes: {short}", flush=True)
    return {"votes": votes, "total": data["costUsd"], "judge": sum(costs), "dearest": max(costs, default=0.0), "runner": data["claudeVersion"],
            "started_at": data["startedAt"]}


def main():
    root, half, candidate, work, out, most = sys.argv[1:7]
    ids, work, out, most = sys.argv[7:], Path(work).resolve(), Path(out), float(most)
    work.mkdir(parents=True, exist_ok=False)
    answers = make_set.load(root)
    make_set.split(answers)
    make_set.name(answers)
    chosen = sorted((a for a in answers if a["half"] == half and (not ids or a["id"] in ids)), key=lambda a: a["id"])
    if ids and len(chosen) != len(set(ids)):
        raise SystemExit("an id is not in this half")
    kept = json.loads(out.read_text()) if out.exists() else {
        "half": half, "candidate": candidate, "judge": CANDIDATES[candidate], "started_at": None, "cost_usd": 0.0, "judge_cost_usd": 0.0, "votes": {}}
    if (kept["half"], kept["candidate"]) != (half, candidate):
        raise SystemExit("the output holds another half or candidate")
    spent, dearest = 0.0, 0.0
    for at in range(0, len(chosen), 4):
        batch = chosen[at:at + 4]
        if spent + 4 * dearest > most:
            print(f"stopped before {[a['id'] for a in batch]}: ${spent:.4f} of ${most:.2f} spent")
            break
        batch_work = work / f"batch-{at // 4 + 1}"
        batch_work.mkdir()
        got = grade_batch(batch, candidate, batch_work, most - spent, outcomes=not ids)
        spent += got["total"]
        dearest = max(dearest, got["dearest"])
        kept["votes"] |= got["votes"]
        kept |= {"runner": got["runner"], "started_at": kept["started_at"] or got["started_at"], "cost_usd": kept["cost_usd"] + got["total"],
                 "judge_cost_usd": kept["judge_cost_usd"] + got["judge"]}
        kept.pop("partial", None)
        kept["judged"] = sum(len(three or []) == 3 for marks in kept["votes"].values() for three in marks.values())
        out.write_text(json.dumps(kept, indent=1, sort_keys=True) + "\n")
    print(f"{candidate} {half}: ${spent:.4f} spent, {len(kept['votes'])} answers in the output")


if __name__ == "__main__":
    main()
