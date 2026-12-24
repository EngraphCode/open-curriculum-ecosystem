"""Tests that a stranger is handed the opening of a plan, no more of it, and no sign of its side.

Run: python3 .agent/skills/planning/plan/evals/openings/test_make_strangers.py
"""

from __future__ import annotations

import importlib.util
import unittest
from pathlib import Path


SPEC = importlib.util.spec_from_file_location(
    "make_strangers", Path(__file__).resolve().parent / "make_strangers.py"
)
assert SPEC and SPEC.loader
MAKER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MAKER)

KEY = {"case-09": {"expected_output": "All three.", "assertions": ["It says what."]}}


def plan(page: str, title: str = "Bread by noon") -> str:
    return f"```markdown\n---\ntype: StrategicPlan\ntitle: {title}\n---\n\n{page}\n```\n"


class OpeningTests(unittest.TestCase):
    def test_is_the_title_and_the_text_before_the_first_section(self) -> None:
        opening = MAKER.opening_of(plan("# Bread by noon\n\nLoaves arrive early.\n\n## Outcome\n\nLater."))
        self.assertEqual(opening.text, "Bread by noon\n\nLoaves arrive early.")
        self.assertEqual(opening.summary_words, 3)

    def test_is_the_start_of_the_page_where_nothing_stands_before_the_first_section(self) -> None:
        opening = MAKER.opening_of(plan("## Outcome\n\nLoaves arrive early."))
        self.assertEqual(opening.text, "Bread by noon\n\n## Outcome\n\nLoaves arrive early.")
        self.assertEqual(opening.summary_words, 0)

    def test_stops_at_a_hundred_words_and_shows_the_cut(self) -> None:
        whole = " ".join(["loaf"] * 100)
        self.assertEqual(MAKER.opening_of(plan(whole)).text, f"Bread by noon\n\n{whole}")
        self.assertEqual(
            MAKER.opening_of(plan(f"{whole} more")).text, f"Bread by noon\n\n{whole} [...]"
        )

    def test_leaves_out_comments_and_the_quotation_marks_of_the_title(self) -> None:
        opening = MAKER.opening_of(plan("<!-- a hint\n-->Loaves arrive.", title="'Bread: by noon'"))
        self.assertEqual(opening.text, "Bread: by noon\n\nLoaves arrive.")

    def test_is_none_where_the_answer_holds_no_front_matter(self) -> None:
        self.assertIsNone(MAKER.opening_of("I could not write the plan."))


class StrangerTests(unittest.TestCase):
    def test_each_plan_becomes_a_case_and_the_map_alone_tells_its_side(self) -> None:
        answers = [
            MAKER.Answer("changed", "case-09.with.1.md", plan("Loaves arrive early.")),
            MAKER.Answer("old", "case-09.with.1.md", plan("## Outcome\n\nLoaves.")),
        ]
        cases, who_read_what, without_plan = MAKER.make_strangers(KEY, answers)
        self.assertEqual([case["id"] for case in cases], [1, 2])
        self.assertEqual(without_plan, [])
        for case, row in zip(cases, who_read_what):
            self.assertEqual(case["assertions"], KEY["case-09"]["assertions"])
            self.assertEqual("## Outcome" in case["prompt"], row["side"] == "old")
            self.assertEqual(set(case), {"id", "prompt", "expected_output", "assertions"})

    def test_an_answer_with_no_plan_is_reported_and_a_case_outside_the_key_is_left(self) -> None:
        refused = MAKER.Answer("old", "case-09.with.2.md", "I could not write the plan.")
        other = MAKER.Answer("old", "case-01.with.1.md", plan("Loaves."))
        self.assertEqual(MAKER.make_strangers(KEY, [refused, other]), ([], [], [refused]))


if __name__ == "__main__":
    unittest.main()
