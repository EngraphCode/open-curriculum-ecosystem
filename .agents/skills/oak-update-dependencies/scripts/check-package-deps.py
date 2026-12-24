#!/usr/bin/env python3
"""Check or refresh package.json dependencies.

Supports npm, pnpm, and yarn lockfile/commands in a
package-manager-aware way.
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Callable, Dict, List
from urllib.parse import unquote


ROOT_HELP = "Project root directory. Defaults to the current working directory."

MANAGER_COMMANDS = {
    "npm": {
        "outdated": ["npm", "outdated", "--json", "--depth=0", "--loglevel=http", "--no-color"],
        "apply": ["npm", "update"],
        "apply_major": ["npx", "npm-check-updates", "-u"],
        "post_apply": ["npm", "install"],
    },
    "pnpm": {
        "outdated": ["pnpm", "outdated", "--json"],
        "apply": ["pnpm", "up"],
        "apply_major": ["pnpm", "up", "--latest"],
    },
    "yarn": {
        "outdated": ["yarn", "outdated", "--json"],
        "apply": ["yarn", "upgrade"],
        "apply_major": ["yarn", "upgrade", "--latest"],
    },
}


NPM_REFUSED = re.compile(r"^npm http fetch GET 40[34] \S*/(\S+)", re.MULTILINE)

Runner = Callable[[List[str], Path], "subprocess.CompletedProcess[str]"]
Resolver = Callable[[Path], Path]


def run_command(
    command: List[str],
    cwd: Path,
) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        command,
        cwd=str(cwd),
        text=True,
        capture_output=True,
        check=False,
    )


def detect_package_manager(project_root: Path, package_json: Dict[str, object]) -> str:
    pm_field = str(package_json.get("packageManager", "")).strip()
    if pm_field:
        base_pm = pm_field.split("@", 1)[0].strip().lower()
        if base_pm in MANAGER_COMMANDS:
            return base_pm

    lock_priority = [
        ("pnpm", project_root / "pnpm-lock.yaml"),
        ("yarn", project_root / "yarn.lock"),
        ("npm", project_root / "package-lock.json"),
        ("npm", project_root / "npm-shrinkwrap.json"),
    ]
    for manager, marker in lock_priority:
        if marker.exists():
            return manager

    for manager in ("pnpm", "yarn", "npm"):
        if shutil.which(manager):
            return manager

    return "npm"


class CheckFailed(RuntimeError):
    """The check could not run or be read, which is never an empty report."""


def parse_package_json(content: bytes) -> Dict[str, object]:
    try:
        package_json = json.loads(content)
    except ValueError as error:
        raise CheckFailed(f"package.json is not JSON: {error}") from error
    if not isinstance(package_json, dict):
        raise CheckFailed("package.json does not hold an object")
    return package_json


def outdated_record(name: str, entry: object) -> Dict[str, str]:
    # Every manager names the wanted version of an outdated package. An entry
    # without one is something else, such as npm's {"error": {...}}.
    if not isinstance(entry, dict) or "wanted" not in entry:
        raise CheckFailed(f"the entry '{name}' is not an outdated package")
    return {
        "name": name,
        "current": str(entry.get("current", "")),
        "wanted": str(entry["wanted"]),
        "latest": str(entry.get("latest", "")),
        "dependencyType": str(entry.get("dependencyType", entry.get("type", ""))),
    }


def parse_json(text: str) -> object:
    try:
        return json.loads(text)
    except json.JSONDecodeError as error:
        raise CheckFailed(f"the output is not JSON: {error}") from error


def parse_yarn_report(text: str) -> List[Dict[str, str]]:
    """Read yarn's report: one JSON event a line, the packages in a table event."""
    records: List[Dict[str, str]] = []
    for line in text.splitlines():
        event = parse_json(line)
        if not isinstance(event, dict) or event.get("type") != "table":
            continue
        try:
            for row in event["data"]["body"]:
                cells = dict(zip(event["data"]["head"], row))
                records.append(
                    {
                        "name": cells["Package"],
                        "current": cells["Current"],
                        "wanted": cells["Wanted"],
                        "latest": cells["Latest"],
                        "dependencyType": cells["Package Type"],
                    }
                )
        except (KeyError, TypeError) as error:
            raise CheckFailed("yarn's table is not a report of packages") from error
    return records


def parse_outdated_payload(manager: str, text: str) -> List[Dict[str, str]]:
    text = text.strip()
    if not text:
        return []
    if manager == "yarn":
        return parse_yarn_report(text)

    report = parse_json(text)
    if not isinstance(report, dict):
        raise CheckFailed("the output is not a report of packages")
    records: List[Dict[str, str]] = []
    for name, value in report.items():
        # npm gives a list when several workspaces hold the same package.
        for entry in value if isinstance(value, list) else [value]:
            record = outdated_record(name, entry)
            if record not in records:
                records.append(record)
    return records


def print_human_report(manager: str, records: List[Dict[str, str]]) -> int:
    if not records:
        print(f"[OK] No outdated dependencies found for {manager}.")
        return 0

    print(f"[WARN] Found {len(records)} outdated dependencies for {manager}.")
    print("name\tcurrent\twanted\tlatest\tdependencyType")
    for item in records:
        print(
            f"{item['name']}\t{item['current']}\t{item['wanted']}\t{item['latest']}\t{item['dependencyType']}"
        )
    return 1


def output_report_json(
    root: Path,
    manager: str,
    records: List[Dict[str, str]],
    apply_mode: bool,
) -> None:
    payload = {
        "path": str(root),
        "manager": manager,
        "applyMode": apply_mode,
        "outdatedCount": len(records),
        "outdated": records,
    }
    print(json.dumps(payload, indent=2))


def is_on_disk(name: str, root: Path, resolve: Resolver) -> bool:
    """Whether node_modules links the package to a directory outside it.

    npm links a workspace member this way, so the registry need not know it.
    """
    modules = root / "node_modules"
    package = resolve(modules / name)
    return "node_modules" not in package.parts and resolve(modules) not in package.parents


def run_outdated_check(
    manager: str, root: Path, run: Runner, resolve: Resolver
) -> List[Dict[str, str]]:
    command = MANAGER_COMMANDS[manager]["outdated"]
    result = run(command, root)
    # Exit 0 means nothing is outdated. Exit 1 means that something is, or that
    # the command failed: only a report that names a package tells them apart.
    try:
        if result.returncode not in (0, 1):
            raise CheckFailed("it did not complete")
        records = parse_outdated_payload(manager, result.stdout)
        if result.returncode == 1 and not records:
            raise CheckFailed("it named no outdated package")
        # npm leaves out a package that the registry answers with 403 or 404, and
        # still exits 0.
        if manager == "npm" and not records:
            for name in map(unquote, NPM_REFUSED.findall(result.stderr)):
                if not is_on_disk(name, root, resolve):
                    raise CheckFailed(f"the registry refused '{name}'")
    except CheckFailed as failure:
        sys.stderr.write(result.stdout)
        sys.stderr.write(result.stderr)
        raise CheckFailed(
            f"{' '.join(command)} exited {result.returncode}: {failure}"
        ) from failure
    return records


def apply_updates(manager: str, root: Path, major: bool, run: Runner) -> int:
    cmds = (
        MANAGER_COMMANDS[manager]["apply_major"]
        if major
        else MANAGER_COMMANDS[manager]["apply"]
    )

    completed = run(cmds, root)
    if completed.returncode != 0:
        sys.stderr.write(completed.stdout + completed.stderr)
        return completed.returncode

    post_cmd = MANAGER_COMMANDS[manager].get("post_apply")
    if post_cmd:
        completed = run(post_cmd, root)
        if completed.returncode != 0:
            sys.stderr.write(completed.stdout + completed.stderr)
            return completed.returncode
    return 0


def parse_args(argv: List[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("path", nargs="?", default=".", help=ROOT_HELP)
    parser.add_argument("--json", action="store_true", help="Output JSON report.")
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Run safe, semver-constrained updates for the detected package manager.",
    )
    parser.add_argument(
        "--major",
        action="store_true",
        help="Include major updates where supported.",
    )
    return parser.parse_args(argv)


def check_dependencies(
    manager: str,
    root: Path,
    args: argparse.Namespace,
    run: Runner,
    resolve: Resolver,
) -> int:
    try:
        records = run_outdated_check(manager, root, run, resolve)
    except CheckFailed as failure:
        sys.stderr.write(f"[ERROR] {failure}\n")
        return 2

    if args.json:
        output_report_json(root, manager, records, args.apply)

    exit_code = (
        print_human_report(manager, records) if not args.json else (0 if not records else 1)
    )

    if args.apply:
        if args.major and manager == "npm":
            ncu_path = shutil.which("npx")
            if not ncu_path:
                sys.stderr.write(
                    "[ERROR] npx is required for npm major upgrades in this mode.\n"
                )
                return 2

        if not records:
            sys.stderr.write("[INFO] Nothing to apply.\n")
            return 0

        update_code = apply_updates(manager, root, args.major, run)
        if update_code != 0:
            sys.stderr.write(f"[ERROR] Update command failed with code {update_code}.\n")
            return update_code
        sys.stderr.write(f"[OK] Applied updates using {manager}.\n")
        # The outdated records were the reason to apply; applied, they are no
        # longer a failure to report.
        return 0

    return exit_code


def main() -> int:
    args = parse_args(sys.argv[1:])
    root = Path(args.path).resolve()

    package_json_path = root / "package.json"
    if not package_json_path.exists():
        sys.stderr.write(f"[ERROR] package.json not found at {package_json_path}\n")
        return 2

    try:
        package_json = parse_package_json(package_json_path.read_bytes())
    except CheckFailed as failure:
        sys.stderr.write(f"[ERROR] {failure}\n")
        return 2
    manager = detect_package_manager(root, package_json)
    # Status lines go to stderr so `--json` leaves stdout as the one JSON document.
    sys.stderr.write(f"[INFO] Detected package manager: {manager}\n")

    if not shutil.which(manager):
        sys.stderr.write(f"[ERROR] {manager} CLI not found on PATH.\n")
        return 2

    return check_dependencies(manager, root, args, run_command, Path.resolve)


def exit_code_of(work: Callable[[], int]) -> int:
    # Python exits 1 on a crash, the code for "outdated".
    try:
        return work()
    except (OSError, UnicodeError) as error:
        sys.stderr.write(f"[ERROR] the script could not finish: {error}\n")
        return 2


if __name__ == "__main__":
    raise SystemExit(exit_code_of(main))
