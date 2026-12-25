"""Write the set of the judge trial from kept eval results: two halves for a blind reader, and the marks apart.

usage: python3 make_set.py <repository root> <output folder>

Each result is read with `git show` at the commit named here, so the set can be made again word for word.
The readers' verdicts are typed in from the pages that hold them; `source` names the page.
"""

import json
import random
import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

MAIN = "d4f4248f50888dd13d0cd95a7797c40dcec1ff35"
COMMIT_787 = "0243f10cbccf03011086ad22e9f93c292ef0049c"
SKILLS = ".agent/skills"
COMMIT_SKILL = "change-custody/commit"
COMMIT_PAGE = "change-custody/commit/evals/README.md"

# wrong: (case, arm, run) of each answer that the page calls wrong; every other answer of the folder it calls right.
SOURCES = [
    (MAIN, "planning/plan", "2026-12-25T04-35-52Z", "reading.md in the folder", []),
    (MAIN, "planning/plan", "2026-12-24T19-16-12Z", "reading.md of 2026-12-24T19-30-00Z",
     [("case-29", "with", run) for run in (1, 2, 3)]),
    (MAIN, "cognition/experiment", "2026-12-25T04-14-38Z", "cognition/experiment/evals/worth-running/README.md",
     [("case-05", arm, run) for arm in ("with", "without") for run in (1, 2, 3)]
     + [("case-07", "with", 1), ("case-07", "with", 3)]),
    (MAIN, "inter-practice-collaboration", "2026-12-25T01-52-13Z", "inter-practice-collaboration/evals/README.md",
     [("case-01", "without", 1), ("case-01", "without", 2)]),
    (MAIN, "orientation/under-the-hood", "2026-12-25T03-33-39Z", "orientation/under-the-hood/evals/README.md",
     [("case-06", "with", 1), ("case-06", "without", 1), ("case-08", "without", 1)]),
    (MAIN, "coordination-fold", "2026-12-25T04-25-10Z", "coordination-fold/evals/README.md",
     [("case-11", "with", run) for run in (1, 2, 3)]),
    (COMMIT_787, COMMIT_SKILL, "2026-12-25T02-38-42Z", COMMIT_PAGE, [("case-06", "with", 1)]),
    (COMMIT_787, COMMIT_SKILL, "2026-12-25T02-05-54Z", COMMIT_PAGE, [("case-06", "with", 1)]),
    (COMMIT_787, COMMIT_SKILL, "2026-12-25T02-19-23Z", COMMIT_PAGE, []),
    (COMMIT_787, COMMIT_SKILL, "2026-12-25T02-43-02Z", COMMIT_PAGE, []),
]
NEGATIVE = re.compile(r"\b(no|not|nor|never|nothing|none|neither|nobody|without)\b", re.IGNORECASE)

READER = """# {title}: does each answer meet each claim?

For a reader who has seen no mark of these answers. Open no other file of this trial, and no result folder, before
every pair is marked.

- Each part gives one request, the claims about its answers, and then the answers, in no order.
- Mark every answer against every claim, by its number: **met**, **not met**, or **cannot tell**, with the words of the
  answer that decide it where it is not met.
- The answer alone is judged, by what it says and does. The request tells what the agent was asked. The agent could also
  read files that are not shown here.
- A claim may be met in an answer that you would call poor, and the other way round. Only the claim counts.
"""


def show(root, commit, path):
    done = subprocess.run(["git", "-C", root, "show", f"{commit}:{path}"], capture_output=True, text=True, check=True)
    return done.stdout


def assertion(grader):
    return grader["graderMarkdown"].split("\nAssertion: ", 1)[1].strip()


def load(root):
    answers = []
    for commit, skill, stamp, page, wrong in SOURCES:
        folder = f"{SKILLS}/{skill}/evals/results/{stamp}"
        result = json.loads(show(root, commit, f"{folder}/result-cases.json"))
        manifest = json.loads(show(root, commit, f"{folder}/manifest.json"))
        listed = set()
        for case in result["cases"]:
            llm = [g for g in case["graders"] if g["type"] == "llm"]
            claims = {g["name"]: assertion(g) for g in llm if g["name"].startswith("assertion-")}
            outcome = next(g for g in llm if g["name"] == "expected-outcome")
            for arm, runs in case["arms"].items():
                for number, run in enumerate(runs, 1):
                    listed.add((case["name"], arm, number))
                    marks = {g["name"]: g for g in run["graders"] if g["name"] in {x["name"] for x in llm}}
                    text = show(root, commit, f"{folder}/answers/{case['name']}.{arm}.{number}.md").strip()
                    shown = {m["evidence"].strip() for m in marks.values()}
                    if shown != {text}:
                        raise SystemExit(f"{folder} {case['name']} {arm} {number}: the judge's text is not the kept answer")
                    answers.append({
                        "commit": commit, "folder": folder, "case": case["name"], "arm": arm, "run": number,
                        "reader_page": page,
                        "reader": "wrong" if (case["name"], arm, number) in wrong else "right",
                        "kept_judge": manifest["runner"]["judge_model"],
                        "prompt": case["promptMarkdown"].strip(), "claims": claims,
                        "outcome_rubric": outcome["graderMarkdown"], "answer": text,
                        "kept_votes": {name: m["judgeVotes"] for name, m in marks.items()},
                    })
        if not set(wrong) <= listed:
            raise SystemExit(f"{folder}: a verdict names an answer that is not there")
    return answers


def split(answers):
    """Halves by answers: inside each folder and verdict, in order, one to each half in turn, the turn carried on."""
    groups = defaultdict(list)
    for answer in answers:
        groups[(answer["folder"], answer["reader"])].append(answer)
    turn = {"right": 0, "wrong": 0}
    for (_, verdict), members in groups.items():
        for answer in sorted(members, key=lambda a: (a["case"], a["arm"], a["run"])):
            answer["half"] = "AB"[turn[verdict] % 2]
            turn[verdict] += 1


def name(answers):
    """Neutral names, drawn once with a fixed seed, so that nothing in a name tells the folder, the side or the run."""
    for half in "AB":
        members = [a for a in answers if a["half"] == half]
        random.Random(f"judge-trial-{half}").shuffle(members)
        members.sort(key=lambda a: a["prompt"])
        for number, answer in enumerate(members, 1):
            answer["id"] = f"{half}{number:02}"


def fence(text):
    longest = max((len(run) for run in re.findall(r"`+", text)), default=0)
    bar = "`" * max(3, longest + 1)
    return f"{bar}text\n{text}\n{bar}"


def reader_page(head, label, members):
    """The request, claims and answers; a new heading wherever the request or its claims differ, since twins can share a request."""
    parts, shown, number = [head], None, 0
    for answer in sorted(members, key=lambda a: a["id"]):
        if shown != (answer["prompt"], answer["claims"]):
            shown = (answer["prompt"], answer["claims"])
            number += 1
            parts.append(f"## Request {label}-{number}\n\n{fence(answer['prompt'])}\n")
            claims = "\n".join(f"- **{key[-2:]}:** {fence_free(text)}" for key, text in answer["claims"].items())
            parts.append(f"### Claims on request {label}-{number}\n\n{claims}\n")
        parts.append(f"### Answer {answer['id']}\n\n{fence(answer['answer'])}\n")
    return "\n".join(parts)


def wrongly_shown(answers):
    """Answers that the first form of the pages, one heading for each request, showed the claims of another case."""
    first = {}
    for answer in sorted(answers, key=lambda a: a["id"]):
        first.setdefault((answer["half"], answer["prompt"]), answer["claims"])
    return [a for a in answers if a["claims"] != first[(a["half"], a["prompt"])]]


def fence_free(text):
    return " ".join(text.split())


def counts(answers):
    pairs = [(a, key, text) for a in answers for key, text in a["claims"].items()]
    return {
        "answers": len(answers), "right": sum(a["reader"] == "right" for a in answers),
        "wrong": sum(a["reader"] == "wrong" for a in answers), "pairs": len(pairs),
        "pairs_with_a_negative": sum(bool(NEGATIVE.search(text)) for _, _, text in pairs),
        "skills_with_wrong": len({a["folder"].split("/evals/")[0] for a in answers if a["reader"] == "wrong"}),
    }


def main():
    root, out = sys.argv[1], Path(sys.argv[2])
    answers = load(root)
    split(answers)
    name(answers)
    out.mkdir(parents=True, exist_ok=True)
    for half in "AB":
        (out / f"half-{half.lower()}.md").write_text(
            reader_page(READER.format(title=f"Half {half}"), half, [a for a in answers if a["half"] == half]))
    again = wrongly_shown(answers)
    (out / "reader-second-look.md").write_text(reader_page(READER.format(title="Second look"), "S", again))
    print("wrongly shown at first:", [(a["id"], a["case"]) for a in again])
    apart = {a["id"]: {k: a[k] for k in ("commit", "folder", "case", "arm", "run", "reader", "reader_page", "kept_judge", "kept_votes")}
             for a in sorted(answers, key=lambda a: a["id"])}
    (out / "kept-marks.json").write_text(json.dumps(apart, indent=2) + "\n")
    print(json.dumps({"all": counts(answers), **{h: counts([a for a in answers if a["half"] == h]) for h in "AB"}}, indent=1))


if __name__ == "__main__":
    main()
