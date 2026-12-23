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
    manager: str,
    code: int,
    stdout: str,
    *flags: str,
    stderr: str = "",
    links: Tuple[Tuple[Path, Path], ...] = (),
) -> Tuple[int, str, str]:
    """The exit code, stdout and stderr of a check whose every command answers alike.

    `links` pairs each symbolic link in the project with the directory it leads to.
    """
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        exit_code = CHECKER.check_dependencies(
            manager,
            ROOT,
            CHECKER.parse_args(list(flags)),
            lambda command, _cwd: subprocess.CompletedProcess(
                command, code, stdout, stderr
            ),
            lambda path: dict(links).get(path, path),
        )
    return exit_code, out.getvalue(), err.getvalue()


class FailedCheckTests(unittest.TestCase):
    FAILURES = [
        ("pnpm says why on stderr alone", "pnpm", 1, ""),
        ("pnpm prints text that is no report", "pnpm", 1, "ERR_PNPM_NO_LOCKFILE"),
        ("npm reports its error as JSON", "npm", 1, NPM_REGISTRY_REFUSED),
        ("yarn prints no table", "yarn", 1, YARN_INFO),
        ("yarn prints a table of another shape", "yarn", 0, YARN_OTHER_TABLE),
        ("yarn has no such command", "yarn", 1, "Usage Error: no script"),
        ("an exit of 1 with an empty report", "npm", 1, "{}"),
        ("an exit of 0 with text that is no report", "pnpm", 0, "not a report"),
        ("an exit of 0 with JSON that is no report", "pnpm", 0, "[]"),
        ("any other exit code", "pnpm", 7, "{}"),
    ]

    def test_a_failed_check_exits_as_failed_and_reports_nothing(self) -> None:
        for name, manager, code, stdout in self.FAILURES:
            for flags in ([], ["--json"], ["--apply"]):
                with self.subTest(name, flags=flags):
                    exit_code, out, _ = check(manager, code, stdout, *flags)
                    self.assertEqual(exit_code, FAILED)
                    self.assertEqual(out, "")

    def test_a_package_npm_was_refused_is_not_clean(self) -> None:
        for answer in [403, 404]:
            with self.subTest(answer):
                log = f"npm http fetch GET {answer} https://registry.example/a 9ms"
                exit_code, out, err = check("npm", 0, "{}", stderr=log)
                self.assertEqual(exit_code, FAILED)
                self.assertEqual(out, "")
                self.assertIn(log, err)

    def test_a_refused_package_in_a_linked_store_is_not_clean(self) -> None:
        store = ROOT / "node_modules/.store/a@1.0.0/node_modules/a"
        log = "npm http fetch GET 404 https://registry.example/a 9ms"
        links = ((ROOT / "node_modules/a", store),)
        self.assertEqual(check("npm", 0, "{}", stderr=log, links=links)[0], FAILED)

    def test_a_refused_package_in_linked_node_modules_is_not_clean(self) -> None:
        log = "npm http fetch GET 404 https://registry.example/a 9ms"
        modules, cache = ROOT / "node_modules", Path("/cache")
        links = ((modules, cache), (modules / "a", cache / "a"))
        self.assertEqual(check("npm", 0, "{}", stderr=log, links=links)[0], FAILED)

    def test_a_crash_exits_as_failed(self) -> None:
        def crash(error: Exception) -> int:
            raise error

        for error in [
            PermissionError("not readable"),
            UnicodeDecodeError("utf-8", b"\xff", 0, 1, "invalid start byte"),
        ]:
            with self.subTest(error):
                err = io.StringIO()
                with contextlib.redirect_stderr(err):
                    exit_code = CHECKER.exit_code_of(lambda: crash(error))
                self.assertEqual(exit_code, FAILED)
                self.assertIn(str(error), err.getvalue())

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

    def test_npm_is_clean_when_the_registry_answered_for_every_package(self) -> None:
        log = "npm http fetch GET 200 https://registry.example/a 404ms"
        self.assertEqual(check("npm", 0, "{}", stderr=log)[0], CLEAN)

    def test_npm_is_clean_when_only_a_workspace_member_was_refused(self) -> None:
        member = "npm http fetch GET 404 https://registry.example/@me%2fb 9ms"
        links = ((ROOT / "node_modules/@me/b", ROOT / "packages/b"),)
        self.assertEqual(check("npm", 0, "{}", stderr=member, links=links)[0], CLEAN)
        both = f"{member}\nnpm http fetch GET 404 https://registry.example/a 9ms"
        self.assertEqual(check("npm", 0, "{}", stderr=both, links=links)[0], FAILED)

    def test_npm_reports_what_it_found_when_another_package_was_refused(self) -> None:
        log = "npm http fetch GET 404 https://registry.example/a 9ms"
        report = json.dumps({"is-odd": ENTRY})
        self.assertEqual(check("npm", 1, report, stderr=log)[0], OUTDATED)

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

    def test_the_plain_report_names_the_outdated_packages(self) -> None:
        exit_code, out, _ = check("pnpm", 1, json.dumps({"is-odd": ENTRY}))
        self.assertEqual(exit_code, OUTDATED)
        self.assertIn("is-odd", out)

    def test_a_package_named_error_is_a_package(self) -> None:
        exit_code, out, _ = check("npm", 1, json.dumps({"error": ENTRY}), "--json")
        self.assertEqual(exit_code, OUTDATED)
        self.assertEqual(json.loads(out)["outdated"][0]["name"], "error")


class ApplyTests(unittest.TestCase):
    def test_an_update_that_fails_is_reported_as_failed(self) -> None:
        report = json.dumps({"is-odd": ENTRY})
        exit_code, _, err = check("pnpm", 1, report, "--apply", stderr="login refused")
        self.assertNotEqual(exit_code, CLEAN)
        self.assertIn("login refused", err)


class PackageJsonTests(unittest.TestCase):
    def test_text_that_is_no_package_json_is_refused(self) -> None:
        for content in [b"{", b"[]", b'"text"', b"\xff"]:
            with self.subTest(content):
                with self.assertRaises(CHECKER.CheckFailed):
                    CHECKER.parse_package_json(content)


if __name__ == "__main__":
    unittest.main()
