"""Tests that the dependency check never reports a check that failed as clean.

Run: python3 .agent/skills/update-dependencies/scripts/test_check_package_deps.py
"""

from __future__ import annotations

import contextlib
import importlib.util
import io
import json
import subprocess
import unittest
from pathlib import Path
from typing import List, Tuple


SPEC = importlib.util.spec_from_file_location(
    "check_package_deps", Path(__file__).resolve().parent / "check-package-deps.py"
)
assert SPEC and SPEC.loader
CHECKER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(CHECKER)

ROOT = Path("/project")
CLEAN = 0
OUTDATED = 1
FAILED = 2

ENTRY = {"current": "2.0.0", "wanted": "2.0.0", "latest": "3.0.1"}
NPM_REGISTRY_REFUSED = json.dumps(
    {"error": {"code": "ECONNREFUSED", "summary": "request failed", "detail": ""}}
)
YARN_INFO = json.dumps({"type": "info", "data": "Color legend"})
YARN_OTHER_TABLE = json.dumps({"type": "table", "data": [["package"], ["is-odd"]]})


def yarn_table(rows: List[List[str]]) -> str:
    head = ["Package", "Current", "Wanted", "Latest", "Package Type", "URL"]
    table = {"type": "table", "data": {"head": head, "body": rows}}
    return f"{YARN_INFO}\n{json.dumps(table)}"


def check(
    manager: str, code: int, stdout: str, *flags: str, stderr: str = ""
) -> Tuple[int, str, str]:
    """The exit code, stdout and stderr of a check whose every command answers alike."""
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        exit_code = CHECKER.check_dependencies(
            manager,
            ROOT,
            CHECKER.parse_args(list(flags)),
            lambda command, _cwd: subprocess.CompletedProcess(
                command, code, stdout, stderr
            ),
        )
    return exit_code, out.getvalue(), err.getvalue()


class FailedCheckTests(unittest.TestCase):
    FAILURES = [
        ("pnpm says why on stderr alone", "pnpm", 1, ""),
        ("pnpm prints text that is no report", "pnpm", 1, "ERR_PNPM_NO_LOCKFILE"),
        ("npm reports its error as JSON", "npm", 1, NPM_REGISTRY_REFUSED),
        ("yarn prints no table", "yarn", 1, YARN_INFO),
        ("yarn prints a table of another shape", "yarn", 1, YARN_OTHER_TABLE),
        ("yarn has no such command", "yarn", 1, "Usage Error: no script"),
        ("an exit of 1 with an empty report", "npm", 1, "{}"),
        ("an exit of 0 with text that is no report", "pnpm", 0, "not a report"),
        ("any other exit code", "pnpm", 7, "{}"),
    ]

    def test_a_failed_check_exits_as_failed_and_reports_nothing(self) -> None:
        for name, manager, code, stdout in self.FAILURES:
            for flags in ([], ["--json"], ["--apply"]):
                with self.subTest(name, flags=flags):
                    exit_code, out, _ = check(manager, code, stdout, *flags)
                    self.assertEqual(exit_code, FAILED)
                    self.assertEqual(out, "")

    def test_a_failed_check_passes_on_what_the_manager_said(self) -> None:
        _, _, err = check("pnpm", 1, "", stderr="No lockfile in directory")
        self.assertIn("No lockfile in directory", err)
        _, _, err = check("npm", 1, NPM_REGISTRY_REFUSED)
        self.assertIn("ECONNREFUSED", err)


class ReportTests(unittest.TestCase):
    def test_nothing_outdated_is_clean(self) -> None:
        for manager, stdout in [("npm", "{}"), ("pnpm", "{}"), ("yarn", "")]:
            with self.subTest(manager):
                self.assertEqual(check(manager, 0, stdout)[0], CLEAN)

    def test_the_outdated_packages_of_each_manager_are_reported(self) -> None:
        row = ["is-odd", "2.0.0", "2.0.0", "3.0.1", "dependencies", "https://x"]
        reports = [
            ("npm", json.dumps({"is-odd": ENTRY})),
            ("npm", json.dumps({"is-odd": [ENTRY, ENTRY]})),
            ("pnpm", json.dumps({"is-odd": ENTRY})),
            ("yarn", yarn_table([row])),
        ]
        for manager, stdout in reports:
            with self.subTest(manager, stdout=stdout):
                exit_code, out, _ = check(manager, 1, stdout, "--json")
                self.assertEqual(exit_code, OUTDATED)
                found = [
                    (item["name"], item["current"], item["latest"])
                    for item in json.loads(out)["outdated"]
                ]
                self.assertEqual(found, [("is-odd", "2.0.0", "3.0.1")])

    def test_a_package_named_error_is_a_package(self) -> None:
        exit_code, out, _ = check("npm", 1, json.dumps({"error": ENTRY}), "--json")
        self.assertEqual(exit_code, OUTDATED)
        self.assertEqual(json.loads(out)["outdated"][0]["name"], "error")


class PackageJsonTests(unittest.TestCase):
    def test_text_that_is_no_package_json_is_refused(self) -> None:
        for content in [b"{", b"[]", b'"text"', b"\xff"]:
            with self.subTest(content):
                with self.assertRaises(CHECKER.CheckFailed):
                    CHECKER.parse_package_json(content)


if __name__ == "__main__":
    unittest.main()
