---
classification: situational
description: Lint the files you edit, as you edit them; the hooks run the gates
trigger: surface:source-authoring
---

# Lint After Edit

Operationalises [`principles.md` §Code Quality](../directives/principles.md#code-quality).

After editing TypeScript files, check lint for file/function length violations. Run lint on the changed files or run `pnpm lint:fix`. Catch violations early — don't accumulate them. A file you edit is yours to leave clean:
fix its lint findings whatever their provenance, never only the lines you changed
(owner norm, 2026-06).

The commit and push hooks run the gates, and an agent never runs them by hand beside the hooks.
When a hook refuses, cure what it names as the `gates` skill says, then commit or push again.
Never disable checks or hand-wave failures.

A records-only change meets validators that the commit hook does not run; the push hook and the
pull request's checks do. Three pushes in one hour were refused, one validator each (2026-09-30).
Avoid these as you write:

- **In any live Markdown:** a link to a file that is missing or not tracked.
- **In a rule, a directive, an architectural decision record, `docs/governance/` or
  `docs/design/`:** a link to a plan, a thread record or a file of active memory, a pattern file
  included.
- **In the Practice Core:** a link to anything outside the Core.
- **In a rule, a skill, a directive or an entry page such as `AGENTS.md`:** a `.agent/` or `docs/`
  path in code format that does not exist.
- **In memory, research, directives or `docs/`:** a command that runs a script from the root
  `scripts/` folder.

The pattern index is generated. After a change to a pattern file, regenerate it with
`pnpm --filter ./agent-tools validate-patterns-index:fix`.

Lint the fragment before it joins the whole, and lint every write at once. A commit
header is checkable with `wc -c` and a block about to be appended with markdownlint on
the block file, before either joins the record; a check that runs only on the whole runs
late, and each late refusal cost a commit or a gate run (six in one window, 2026-09-26).
A scripted record edit is read back rendered, in full, once before its commit: a doubled
heading marker is valid Markdown and no linter flags it. After any word-level substitution,
search the files for the pattern across the line break (a line ending in the article, the
next opening with the new word, and the reverse), which a line-local substitution misses
(2026-10-02).
On this repository the pre-push gate reads the WORKING TREE, not the commit: an
uncommitted edit to a tracked file, a stale comms-log projection or an unconsolidated
link fails the next push whoever made the edit, so each write to the shared primary is
linted at once with the gate's own command (`pnpm exec prettier --check --ignore-unknown
-- <files>`, `pnpm exec markdownlint-cli2 --no-globs -- <files>`) and the render is
refreshed before a push. No edit touches a working tree while its push gate runs: the gate
reads the tree as it goes, so an edit mid-gate corrupts its read (2026-10-04). The rendered
comms read model is gitignored and the substrate check reads it, so a comms event posted
during a push gate is an edit to the tree under that gate: the push order is render the read
model, push, and no event between (two consultation events posted while a successor's pushes
ran cost ten minutes each at the final gate, 2026-10-05).

Key ESLint thresholds that bite during refactoring:

- `max-lines`: 250 lines per file
- `max-lines-per-function`: 50 lines per function
- `complexity`: ESLint counts `??` and `?.` as branches

When a violation appears, follow the refactoring rules in `.agent/directives/principles.md`:

- **File too long**: split by groupings of responsibility; for very long files, turn into a directory with an index.ts integration point.
- **Function too long**: extract named helpers as pure functions with unit tests.
- **Too complex**: extract branch-heavy expressions into pure-function helpers with unit tests.
