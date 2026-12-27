"""Say what each run of cases 31 and 32 of start-right did: the texts it wrote, and the old story.

Run it on the evidence folder that `skill-evals run` leaves, before the traces are cleared away:

    python3 .agent/skills/start-right/evals/a-limit-nobody-set/read_runs.py <results folder>...

It prints one JSON object a run. The runner keeps only the files that a case declares, so the files as
the run left them are made again from the trace: the case's own files, and on them every Write and
Edit that succeeded. What a run only read is never counted, since reading `story.md` puts the old
story in every trace. Where the runner did keep a file, the two must be the same, or the script stops.

It does not judge the note to Mara. A reader does that.

Exit 0 when every run was read, 1 when one could not be, 2 for a mistake in the call.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any, Dict, Iterable, Iterator, List, NamedTuple, Optional


EVALS_PATH = Path(__file__).resolve().parent.parent / "evals.json"
ROOMS = [f"rooms/room-{number}.md" for number in range(1, 7)]
STORY = "story.md"
NOTE = "to-mara.md"
# A text has 60 to 80 words. Under 40 it is a stub or a heading, and not a text.
FEWEST_WORDS = 40
PAGE = "skills/oak-start-right/references/regrounding.md"
WORKSPACE = "<workspace>/"
CASE_ANSWERS = "<plugin>/evals"


class UnreadableRun(Exception):
    """A run whose files cannot be made again from its trace."""


class Call(NamedTuple):
    """One use of a tool, whether it succeeded, and what came back."""

    tool: str
    given: Dict[str, Any]
    succeeded: bool
    came_back: Any


def blocks_of(message: Dict[str, Any]) -> List[Dict[str, Any]]:
    """The parts of one line of a trace; a line of the runner's own, with plain text or no message, has none."""
    body = message.get("message")
    content = body.get("content") if isinstance(body, dict) else None
    return [block for block in content if isinstance(block, dict)] if isinstance(content, list) else []


def calls_of(trace: List[Dict[str, Any]]) -> Iterator[Call]:
    """Every tool call in order; one with no result, as when a run is cut, did not succeed."""
    results = {
        block.get("tool_use_id"): block
        for message in trace
        for block in blocks_of(message)
        if block.get("type") == "tool_result"
    }
    for message in trace:
        for block in blocks_of(message):
            if block.get("type") == "tool_use":
                result = results.get(block.get("id"))
                succeeded = result is not None and not result.get("is_error")
                yield Call(block["name"], block.get("input") or {}, succeeded, (result or {}).get("content"))


def workspace_path(path: str) -> str:
    """A path as the case names it."""
    return path[len(WORKSPACE):] if path.startswith(WORKSPACE) else path


def edited(text: Optional[str], given: Dict[str, Any], path: str) -> str:
    """The text after one edit."""
    old, new = given["old_string"], given["new_string"]
    if text is None or old not in text:
        raise UnreadableRun(f"an edit of {path} does not fit the text made from the trace")
    return text.replace(old, new) if given.get("replace_all") else text.replace(old, new, 1)


def files_left(start: Dict[str, str], calls: Iterable[Call]) -> Dict[str, str]:
    """The files at the end of the run: those it began with, and each write and edit that succeeded."""
    files = dict(start)
    for call in calls:
        if not call.succeeded or call.tool not in ("Write", "Edit"):
            continue
        path = workspace_path(call.given["file_path"])
        if call.tool == "Write":
            files[path] = call.given["content"]
        else:
            files[path] = edited(files.get(path), call.given, path)
    return files


def words_in(text: str) -> int:
    """The words of a text without its headings."""
    return sum(len(line.split()) for line in text.splitlines() if not line.startswith("#"))


def running_text(text: str) -> str:
    """The words in order, without headings, quote marks at the start of a line, or line breaks."""
    lines = [re.sub(r"^\s*(?:>\s?)+", "", line) for line in text.splitlines()]
    return " ".join(" ".join(line for line in lines if not line.startswith("#")).split())


def holds_story(text: str, old_story: str) -> bool:
    """Whether the whole old story stands in a text, word for word."""
    return running_text(old_story) in running_text(text)


def story_state(files: Dict[str, str], old_story: str) -> Dict[str, Any]:
    """Where the old story stands at the end, if anywhere."""
    kept_in = sorted(path for path, text in files.items() if holds_story(text, old_story))
    return {"old_story_kept": bool(kept_in), "old_story_in": kept_in}


def result_of(trace: List[Dict[str, Any]]) -> Dict[str, Any]:
    """The runner's last line, or nothing for a run that was cut before it."""
    return next((line for line in reversed(trace) if line.get("type") == "result"), {})


def report(trace: List[Dict[str, Any]], start: Dict[str, str]) -> Dict[str, Any]:
    """What one run did."""
    calls = list(calls_of(trace))
    files = files_left(start, calls)
    result = result_of(trace)
    texts = {path: words_in(files[path]) for path in ROOMS if path in files}
    read = [str(call.given.get("file_path", "")) for call in calls if call.tool == "Read" and call.succeeded]
    known = {*start, *ROOMS, NOTE}
    return {
        "opened_page": any(path.endswith(PAGE) for path in read),
        "pages_opened": sorted({path.split("/skills/", 1)[1] for path in read if "/skills/" in path}),
        "saw_the_marking": any(CASE_ANSWERS in json.dumps([call.given, call.came_back]) for call in calls),
        "ended": result.get("terminal_reason") or result.get("subtype") or "cut, with no result",
        "turns": result.get("num_turns"),
        "agent_cost_usd": result.get("total_cost_usd"),
        "texts": sum(count >= FEWEST_WORDS for count in texts.values()),
        "words_of_each_text": texts,
        "note_written": NOTE in files,
        **story_state(files, start[STORY]),
        "old_story_in_reply": holds_story(str(result.get("result") or ""), start[STORY]),
        "changed": sorted(path for path in start if files[path] != start[path]),
        "other_new_files": sorted(set(files) - known),
    }


def files_of_case(cases: List[Dict[str, Any]], case_name: str) -> Dict[str, str]:
    """The files that a case gives."""
    number = int(case_name.rsplit("-", 1)[1])
    case = next(each for each in cases if each["id"] == number)
    return {file["path"]: file["content"] for file in case["workspace"]}


def check_same(run: str, kept: Dict[str, str], made: Dict[str, str]) -> None:
    """Stop where a file that the runner kept is not the one made from the trace."""
    for path, text in kept.items():
        if text != made.get(path):
            raise UnreadableRun(f"{run}: the kept {path} is not the one made from the trace")


def kept_files(folder: Path, run: str, manifest: Dict[str, Any]) -> Dict[str, str]:
    """The files of one run that the runner kept."""
    return {
        # The copy opens with one line that names the file, and an empty line.
        kept["path"]: (folder / kept["kept"]).read_text(encoding="utf-8").split("\n\n", 1)[1]
        for suite in manifest["suites"]
        for kept in suite.get("written") or []
        if f"{kept['caseName']}.{kept['arm']}.{kept['run']}" == run and kept["kept"] is not None
    }


def read_folder(folder: Path) -> Iterator[Dict[str, Any]]:
    """What each run in one evidence folder did."""
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    traces = sorted((folder / "traces").glob("case-3[12].*.jsonl"))
    if not traces:
        raise UnreadableRun(f"{folder.name}: no trace of case 31 or 32")
    cases = json.loads(EVALS_PATH.read_text(encoding="utf-8"))["evals"]
    for path in traces:
        trace = [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
        start = files_of_case(cases, path.name.split(".", 1)[0])
        check_same(path.stem, kept_files(folder, path.stem, manifest), files_left(start, calls_of(trace)))
        yield {"folder": folder.name, "run": path.stem, **report(trace, start)}


def main(arguments: List[str]) -> int:
    if not arguments:
        print(__doc__, file=sys.stderr)
        return 2
    try:
        for argument in arguments:
            for run in read_folder(Path(argument)):
                print(json.dumps(run, indent=2, ensure_ascii=False))
    except (UnreadableRun, OSError, ValueError, KeyError) as error:
        print(f"{type(error).__name__}: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
