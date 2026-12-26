---
name: oak-gates
description: "Read a quality-gate refusal and cure it: fix every issue it names, wherever it is, then commit or push again. Use when a commit, push or CI gate fails. Not for running the gates by hand, which the hooks do (commit, pr-lifecycle)."
---

<!-- Generated from `.agent/skills/change-custody/gates/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Gates

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Read a quality-gate refusal and fix every issue it names.

The hooks run the quality gates: the pre-commit hook the light gate, the
pre-push hook the full aggregate `pnpm check`, the host's product legs inside
it, under a host gate slot (owner, 2026-10-04: light commit, full push), and CI
the same legs, or only the Markdown gates on a pull request that changes only
Markdown (ADR-121). An agent never runs the gates by hand beside the
hooks (owner, 2026-09-14: "the commit triggers the gates, there is no point
and a fair amount of cost running the gates separately as well, never, ever
do that"). This skill is for reading a refusal and curing it: fix any and all
issues that arise, regardless of location or cause, then commit or push again.

Judge an unused file, export or dependency on the default branch, and not from your own branch's view: its
users may stand on another open branch.

One cure is not yours to make: in a shared checkout, a file that another agent
is changing now. Leave it, tell that agent, and push your own commits from a
clean worktree ([`worktree-hygiene`](../../../.agent/rules/worktree-hygiene.md) §8).

A check on GitHub that failed for a cause outside the repository, such as a
download that was down, is not cured in the code. Read the cause in its log, and
re-run the check once the cause has settled
([how](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-5-watch.md)).

After each fix the hook **re-runs the quality gate sequence from the
beginning**. This prevents regressions to earlier gates from later fixes.

Treat the gate surface as a stack, not a flat list. An upstream red gate can
hide downstream failures because later stages do not become trustworthy until
the earlier stage is green. When one gate clears, expect the next gate to
surface a previously hidden problem. In the push hook each
`turbo run --continue` leg below goes on past a failure, so one refusal can name
several failures of that leg; a later leg shows its own only when the earlier
legs pass. Final acceptance still requires the sequence below to pass cleanly
from the beginning.

The sequence is the current `pnpm check` script — the canonical read-only
aggregate local proof gate — unrolled one leg per line, followed by the host's
gates outside it. The Practice-operation legs (format, markdown, shell lint,
lint, type-check, test, the validators) are the family's and read the same in
every estate; the product legs are the host's, and each estate's block below
names its own. Re-read `package.json` before editing this list;
the root script is the source of truth when the gate graph changes, and the
cited-scripts validator refuses a `pnpm <script>` citation that `package.json`
does not define (its sibling, the cited-paths validator, refuses a
code-formatted `.agent/` or `docs/` path that does not exist).

## The Sequence

The hook runs each gate in order; when one refuses, fix the issue, then
commit or push again.

The commit hook refuses a commit that stages what looks like a secret, and names
the file, the line and the rule. Take the value out, stage the file again and
commit again. Run `git cat-file -t <its first nine characters>`: if it prints `commit`,
the value is a commit id and no secret: write those nine characters, or take it out of
a permanent document (ADR, PDR, rule). If it prints anything else, or fails, treat the
value as a secret. Where the hooks run, there is no scan to run by hand before a commit;
a host that works with the hooks off keeps the scans that its own page names. Where
the hook says that `gitleaks` is missing, or that the scan did not pass and gave no
list of findings, cure that first.

One refusal at the push is not a broken gate: `review-cost gate` prints `HELD`
when the pull request's reviews have used its budget. Decide whether another
round is worth its cost; if it is, write that decision in the form the refusal
gives, one line for each push past the budget, in the worktree that pushes, and
push again ([the review-round state machine](../../../.agent/skills/change-custody/pr-lifecycle/references/review-round-state-machine.md)).

The legs of `check` here are OCE's:

```bash
# OCE: pnpm check, as the push hook runs it (the TypeScript family's sequence, with this
# host's product gates in the two host slots)
pnpm secrets:scan
pnpm format-check:root
pnpm markdownlint-check:root
pnpm lint:shell               # shellcheck over every tracked shell script
pnpm lint:runtime-only
turbo run --continue sdk-codegen                            # host slot: regenerates the SDK
turbo run --continue build type-check lint test test:e2e   # the family's gate leg, every workspace
turbo run --continue test:ui test:widget test:a11y test:widget:ui test:widget:a11y   # host slot
pnpm mutate:foundations       # the mutation tests of packages/foundations
pnpm planning-ontology:check  # the cases of the planning ontology
pnpm knip:gate
pnpm depcruise
pnpm portability:check
pnpm subagents:check
pnpm skills:check
pnpm encoding:check
pnpm repo-validators:check    # the family's validators, then this host's
pnpm docs-validators:check
```

The host's gates outside `check` (OCE: the pull request's checks also run CodeQL,
Sonar and, unless it changes only Markdown, the Windows job; ADR-121, design
principle 1, names every check that runs only on GitHub) are not in that block.

Use mutating repair commands such as `pnpm fix` (the mutating aggregate),
`pnpm lint:fix`, `pnpm markdownlint:root` or `pnpm format:root` only to fix a
failing proof, then commit or push again, so that the checks run from the
beginning (`pnpm fix:docs` repairs and re-proves the docs subset). Before
`pnpm markdownlint:root` or `pnpm format:root`, reword any prose line in Markdown
that begins with a list marker (`+`, `-` or `*`, then a space): either command can
make it a list item, and `pnpm fix` and `pnpm fix:docs` run both. In a shared checkout, run one
only while no live peer's file it covers is uncommitted; otherwise fix the
settled files by name, with the commands in
[`stage-by-explicit-pathspec`](../../../.agent/rules/stage-by-explicit-pathspec.md). Do not treat mutating
repair commands as final evidence that the tree is clean.

## Rules

1. **All issues are blocking** - There is no such thing as "someone else's problem"; a peer's live file is cured by the peer, once you have told them
2. **Fix, don't disable** - Never use `eslint-disable`, `@ts-ignore`, or similar escapes
3. **Restart on fix** - After fixing any issue, commit or push again, so that the checks run from the beginning
4. **No skipping** - Every gate must pass before proceeding to the next

## Process

For each gate in the sequence above:

- If the gate refuses, fix the issue
- After fixing, commit or push again: the hook restarts from the beginning
- If the gate passes, the hook hands over to the next one

The full sequence mirrors `pnpm check` in the host's `package.json`.

## Success Criteria

All gates pass without:

- Disabled checks
- Skipped tests
- Type assertions (`as`, `any`, `!`)
- Ignored errors

When complete, confirm: "All quality gates pass."
