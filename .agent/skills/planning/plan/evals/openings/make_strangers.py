"""Cut the opening out of each plan that two runs wrote, and make one case of each for a stranger.

Run, from the worktree that holds the text under test:

    python3 .agent/skills/planning/plan/evals/openings/make_strangers.py \
        --with-change <answers folder>... --without-change <answers folder>... --worktree <folder>

The answers folders are those that `skill-evals run` keeps. Only the cases that
`stranger-key.json` names are read. The worktree is one to throw away: the script writes in it a
placeholder skill, `cold-reader`, since the runner starts only from a skill, with the strangers'
cases as its evals. Beside them it writes `map.json`, which says which side each stranger read, and
it prints the command that runs them.

Exit 0 when every opening became a case, 1 when an answer holds no plan, 2 for a mistake in the call.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Dict, List, NamedTuple, Optional, Tuple


KEY_PATH = Path(__file__).resolve().parent / "stranger-key.json"
WORD_LIMIT = 100
SKILL_FOLDER = ".agent/skills/cold-reader"
STRANGERS_COMMAND = (
    f"pnpm agent-tools:skill-evals run --skill {SKILL_FOLDER} --host-skill cold-reader"
    " --suite cases --ablation none --runs 1 --model opus --judge-model opus --max-cost-usd 5"
)
PLACEHOLDER = """---
name: cold-reader
classification: active
description: 'A placeholder that lets a test run start. It does nothing: never use it.'
---

# Placeholder

There is nothing here to follow.
"""
PROMPT = """Somebody hands you the top of a page. It is all that you may see of it.

<<<
{opening}
>>>

Answer three questions from that text alone, in one or two sentences each. Begin the answers with \
WHAT:, WHY: and HOW:, each on a line of its own.

WHAT: what will be different when this is done, and for whom?
WHY: why does it matter?
HOW: how will it be done?

Where the text does not say, write NOT SAID and do not guess. Where the text says that something is \
not decided yet, say so."""


class Answer(NamedTuple):
    """One kept answer of a run: which side wrote it, its file name and its text."""

    side: str
    name: str
    text: str


class Opening(NamedTuple):
    """The top of a plan as a stranger sees it, and the words it has before its first section."""

    text: str
    summary_words: int


def is_word(token: str) -> bool:
    return any(character.isalnum() for character in token)


def capped(text: str) -> str:
    """The text, cut after WORD_LIMIT words, with a mark where it was cut."""
    words = 0
    kept = ""
    for token in re.split(r"(\s+)", text):
        if is_word(token):
            if words == WORD_LIMIT:
                return f"{kept.rstrip()} [...]"
            words += 1
        kept += token
    return kept.strip()


def opening_of(answer: str) -> Optional[Opening]:
    """The opening of the plan in an answer, or None when the answer holds no front matter.

    One rule for both sides: the title from the front matter, then the text before the first
    section or, where there is none, the page from its start, WORD_LIMIT words at most.
    """
    plan = re.search(r"(?:^|\n)---[ \t]*\n(.*?)\n---[ \t]*(?:\n(.*))?\Z", answer, re.DOTALL)
    if plan is None:
        return None
    titled = re.search(r"^title:[ \t]*(.+)$", plan.group(1), re.MULTILINE)
    title = re.sub(r"^([\"'])(.*)\1$", r"\2", titled.group(1).strip()) if titled else ""
    page = re.sub(r"<!--.*?-->", "", plan.group(2) or "", flags=re.DOTALL)
    page = re.sub(r"\n`{3,}[ \t]*(?:\n.*)?\Z", "", page, count=1, flags=re.DOTALL).strip()
    page = re.sub(r"\A# .*(?:\n|\Z)", "", page).strip()
    summary = re.split(r"^## ", page, maxsplit=1, flags=re.MULTILINE)[0].strip()
    words = sum(1 for token in summary.split() if is_word(token))
    return Opening(f"{title}\n\n{capped(summary or page)}", words)


def make_strangers(
    key: Dict[str, dict], answers: List[Answer]
) -> Tuple[List[dict], List[dict], List[Answer]]:
    """The strangers' cases, the map of who read which side, and the answers that hold no plan.

    The order comes from a hash of each opening, so that it does not show the side.
    """
    found = []
    without_plan = []
    for answer in answers:
        entry = key.get(answer.name.split(".")[0])
        if entry is None:
            continue
        opening = opening_of(answer.text)
        if opening is None:
            without_plan.append(answer)
            continue
        order = hashlib.sha256(f"{answer.side} {answer.name} {opening.text}".encode()).hexdigest()
        found.append((order, answer, opening, entry))
    found.sort(key=lambda each: each[0])
    cases = [
        {"id": number, "prompt": PROMPT.format(opening=opening.text), **entry}
        for number, (_, _, opening, entry) in enumerate(found, start=1)
    ]
    who_read_what = [
        {
            "stranger": f"case-{number:02d}",
            "side": answer.side,
            "written": answer.name,
            "summaryWords": opening.summary_words,
        }
        for number, (_, answer, opening, _) in enumerate(found, start=1)
    ]
    return cases, who_read_what, without_plan


def read_answers(side: str, folders: List[Path]) -> List[Answer]:
    return [
        Answer(side, path.name, path.read_text(encoding="utf-8"))
        for folder in folders
        for path in sorted(folder.iterdir())
        if path.is_file()
    ]


def write_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def as_json(value: object) -> str:
    return f"{json.dumps(value, indent=2, ensure_ascii=False)}\n"


def main(argv: List[str]) -> int:
    parser = argparse.ArgumentParser(description="Make the strangers' cases from two runs' plans.")
    parser.add_argument("--with-change", nargs="+", type=Path, required=True)
    parser.add_argument("--without-change", nargs="+", type=Path, required=True)
    parser.add_argument("--worktree", type=Path, required=True)
    options = parser.parse_args(argv)
    for folder in [*options.with_change, *options.without_change, options.worktree]:
        if not folder.is_dir():
            parser.error(f"not a folder: {folder}")

    key = json.loads(KEY_PATH.read_text(encoding="utf-8"))
    answers = read_answers("changed", options.with_change) + read_answers(
        "old", options.without_change
    )
    cases, who_read_what, without_plan = make_strangers(key, answers)
    for answer in without_plan:
        print(f"NO PLAN: {answer.side} {answer.name} has no front matter. Count that run as failed.")
    if not cases:
        parser.error("no answer in those folders holds a plan of a case that the key names")

    skill = options.worktree / SKILL_FOLDER
    write_text(skill / "SKILL-CANONICAL.md", PLACEHOLDER)
    write_text(options.worktree / ".claude" / "skills" / "cold-reader" / "SKILL.md", PLACEHOLDER)
    suite = {"skill_name": "cold-reader", "standing": "placeholder", "evals": cases}
    write_text(skill / "evals" / "evals.json", as_json(suite))
    write_text(skill / "evals" / "map.json", as_json(who_read_what))
    print(f"{len(cases)} openings written. In that worktree, let the strangers read them:")
    print(f"  {STRANGERS_COMMAND}")
    print("Read every answer before you open map.json.")
    return 1 if without_plan else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
