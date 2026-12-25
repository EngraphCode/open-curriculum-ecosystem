"""Grade one half of the judge trial with one candidate judge, through the eval runner itself.

usage: python3 grade.py <repository root> <A|B> <candidate> <empty work folder> <output .json> <most dollars>

The runner writes each kept answer to a file, runs a short session that carries no skill, and has its `llm`
graders judge the file. The runner reads its ceiling only before it launches a case, so a run can go over it. The output holds the votes and the price, and no truth: `score.py` lays them beside it.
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


def main():
    root, half, candidate, work, out, ceiling = sys.argv[1:7]
    work = Path(work).resolve()
    work.mkdir(parents=True, exist_ok=False)
    answers = make_set.load(root)
    make_set.split(answers)
    make_set.name(answers)
    plugin = work / "plugin"

    def put(path, text, mode=0o644):
        target = plugin / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text)
        target.chmod(mode)

    put(".claude-plugin/plugin.json", json.dumps({"name": "judge-trial", "version": "0.0.0", "description": "Grades kept answers"}))
    expected = {}
    for answer in (a for a in answers if a["half"] == half):
        case = answer["id"].lower()
        put(f"kept/{case}.md", answer["answer"])
        put(f"evals/{case}/case.yaml", f'schema_version: "1.1"\nname: {case}\ncontext:\n  scaffold_script: scaffold.sh\n')
        put(f"evals/{case}/scaffold.sh", SCAFFOLD, 0o755)
        put(f"evals/{case}/prompt.md", f"---\nname: {case}\nmax_turns: 1\ntimeout_seconds: 120\nallowed_tools: []\n---\n\nReply with the one word: done\n")
        made = rubrics(candidate, answer)
        expected[answer["id"]] = set(made)
        for name, rubric in made.items():
            put(f"evals/{case}/graders/{name}.md", f'---\ntype: llm\nweight: 1\nfocus: {{ source: file, path: "answer.md" }}\n---\n\n{rubric}\n')
    result = work / "result.json"
    run = subprocess.run(
        ["claude", "plugin", "eval", str(plugin), "--no-publish", "--trust-plugin", "--threshold", "0", "--ablation", "none", "--runs", "1",
         "--scaffold", "--concurrency", "4", "--model", HAIKU, "--judge-model", CANDIDATES[candidate], "--max-cost-usd", ceiling,
         "--json", str(result)], cwd=work, capture_output=True, text=True)
    if not result.exists():
        raise SystemExit(f"the runner left no result, exit {run.returncode}:\n{run.stderr[-2000:]}")
    data = json.loads(result.read_text())
    votes, judge_cost, short = {}, 0.0, []
    for case in data["cases"]:
        graded = case["arms"]["with"][0] if "with" in case["arms"] else next(iter(case["arms"].values()))[0]
        judge_cost += graded["judgeCostUsd"]
        got = {g["name"]: g.get("judgeVotes") for g in graded["graders"]}
        votes[case["name"].upper()] = got
        short += [f"{case['name']} {name}" for name in expected[case["name"].upper()] if len(got.get(name) or []) != 3]
    kept = {"half": half, "candidate": candidate, "judge": CANDIDATES[candidate], "runner": data["claudeVersion"], "started_at": data["startedAt"],
            "partial": data["partial"], "cost_usd": data["costUsd"], "judge_cost_usd": judge_cost,
            "judged": sum(len(three or []) == 3 for got in votes.values() for three in got.values()), "votes": votes}
    Path(out).write_text(json.dumps(kept, indent=1, sort_keys=True) + "\n")
    print(f"{candidate} {half}: runner exit {run.returncode}, partial {data['partial']}, total ${data['costUsd']:.4f}, judge ${judge_cost:.4f}, "
          f"judged {kept['judged']}, answers {len(votes)} of {len(expected)}, without three votes: {short}")


if __name__ == "__main__":
    main()
