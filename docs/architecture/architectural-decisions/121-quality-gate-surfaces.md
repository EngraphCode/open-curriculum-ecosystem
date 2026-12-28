# ADR-121: Quality Gate Surfaces

**Status**: Accepted
**Date**: 2026-02-25
**Updated**: 2026-12-27
**Related**: [ADR-013 (Husky and lint-staged)](013-husky-and-lint-staged.md), [ADR-043 (Type Generation in Build and CI)](043-codegen-in-build-and-ci.md), [ADR-111 (Secret Scanning Quality Gate)](111-secret-scanning-quality-gate.md), [ADR-147 (Browser Accessibility)](147-browser-accessibility-as-blocking-quality-gate.md), [ADR-161 (Network-Free PR Checks)](161-network-free-pr-check-ci-boundary.md), [ADR-174 (Dependency Vulnerability Scanning)](174-dependency-vulnerability-scanning-quality-gate.md), [ADR-204 (Merge-Gate Strategy)](204-merge-gate-strategy-require-up-to-date-not-merge-queue.md)

## Context

The repository enforces quality through multiple surfaces, each triggered at
a different point in the development lifecycle. The term "CI" has been used
loosely to refer to any of these, creating confusion about what runs where
and why. Reviewer findings in Phase 7 identified gaps where checks existed
in some surfaces but not others, with no documented rationale for the
differences.

The five surfaces are:

1. **Pre-commit hook** (`.husky/pre-commit`) — runs on every `git commit`.
   Must be fast (< 60s) to avoid disrupting flow.
2. **Commit-msg hook** (`.husky/commit-msg`) — validates commit message
   format and blocks accidental breaking changes.
3. **Pre-push hook** (`.husky/pre-push`) — runs before `git push`. Can be
   thorough (2-5 min) since pushes are less frequent.
   It checks the commits a push sends: a push that only deletes refs sends
   none and runs no check, and a push that deletes a ref and sends commits
   is refused.
4. **GitHub CI workflow** (`.github/workflows/ci.yml`) — runs on PRs and
   pushes to `main`. Canonical remote gate. Must be self-contained (no
   local tooling assumptions).
5. **Local commands** (`pnpm check`, `pnpm make`, `pnpm check:docs`) —
   developer-initiated.
   `pnpm check` is the canonical aggregate gate and the most comprehensive;
   `pnpm make` is build-and-fix. The former `pnpm qg` verify-only surface was
   removed because it duplicated full-gate narratives and created onboarding
   drift. `pnpm check:docs` is a deliberately focused, verify-only aggregate for
   documentation work and makes no full-repository verification claim.

## Decision

Each surface has a defined purpose and a specific set of checks. The
governing principle is: **pre-push and CI run the same check set**, so a
CI-only failure is immediately diagnostic — it indicates an environmental
or configuration issue, never a missing check. There are two exceptions. Some
checks run only on GitHub (design principle 1 names them). And on a
Markdown-only pull request CI runs only the Markdown gate set (see the CI
bullet below), while the pre-push hook still runs everything, unless the push
skips it by the owner's ruling on Markdown-only pushes.

### Coverage matrix

| Check                   | pre-commit         | pre-push    | CI workflow  | pnpm check                    |
| ----------------------- | ------------------ | ----------- | ------------ | ----------------------------- |
| secret scan             | Staged changes     | New commits | New commits  | --                            |
| sdk-codegen             | --                 | Yes         | Yes          | Yes                           |
| build                   | --                 | Yes         | Yes          | Yes                           |
| format-check            | Staged files       | Yes         | Yes          | Yes (format-check:root)       |
| markdownlint            | Staged files       | Yes         | Yes          | Yes (markdownlint-check:root) |
| subagents:check         | --                 | Yes         | Yes          | Yes                           |
| portability:check       | --                 | Yes         | Yes          | Yes                           |
| skills:check            | --                 | Yes         | Yes          | Yes                           |
| encoding:check          | --                 | Yes         | Yes          | Yes                           |
| knip (knip:gate)        | --                 | Yes         | Yes          | Yes                           |
| depcruise               | --                 | Yes         | Yes          | Yes                           |
| repo-validators         | --                 | Yes         | Yes          | Yes                           |
| docs-validators         | --                 | Yes         | Yes          | Yes                           |
| type-check              | --                 | Yes         | Yes          | Yes                           |
| lint                    | Changed workspaces | Yes         | Yes          | Yes                           |
| lint:shell              | --                 | Yes         | Yes          | Yes                           |
| lint:runtime-only       | --                 | Yes         | Yes          | Yes                           |
| test                    | --                 | Yes         | Yes          | Yes                           |
| mutate:foundations      | --                 | Yes         | Yes          | Yes                           |
| planning-ontology:check | --                 | Yes         | If changed   | Yes                           |
| test:widget             | --                 | Yes         | Yes          | Yes                           |
| test:widget:ui          | --                 | Yes         | Yes          | Yes                           |
| test:widget:a11y        | --                 | Yes         | Yes          | Yes                           |
| test:e2e                | --                 | Yes         | Yes          | Yes                           |
| test:ui                 | --                 | Yes         | Yes          | Yes                           |
| test:a11y               | --                 | Yes         | Yes          | Yes                           |
| review cost gate        | --                 | Yes         | --           | --                            |
| windows-basic           | --                 | --          | Yes          | --                            |
| SonarCloud              | --                 | --          | PRs, `main`  | --                            |
| CodeQL                  | --                 | --          | Own workflow | --                            |
| dependency-review       | --                 | --          | PR advisory  | --                            |
| Vercel deployment       | --                 | --          | PR status    | --                            |
| preview-serves          | --                 | --          | Own workflow | --                            |
| schema-drift            | --                 | --          | advisory     | --                            |

### Rationale for exclusions

- **The schema-cache drift signal is advisory, by design, and runs only in CI.**
  `ci-schema-drift-check` compares the committed OpenAPI schema cache with the
  live upstream spec and renders one verdict onto the step summary, a
  `::warning` annotation, and an informational commit status
  (`schema-drift (advisory)`). The
  `schema-drift` / `schema-drift-status` pair never fails on its verdict, so the
  `run-quality-gates` fan-in that needs both blocks only on a broken job and no
  PR or push check depends on the upstream fetch (ADR-161's boundary holds: a
  stale cache is a signal to refresh, never a merge gate).

- **Pre-commit is light, by the owner's ruling.** The owner ruled "light commit,
  full push" on 2026-09-12 and confirmed it on 2026-10-04 as the convention of
  the TypeScript family's repositories; the hooks follow it from
  2026-10-05. A commit scans what is staged for secrets (by the owner's word of
  2026-12-24), checks the format and the Markdown of its staged files and lints
  the workspaces changed since `HEAD`, with their dependents. Every other check
  waits for the push: `sdk-codegen`, `build`, `type-check`, `test`, `knip`,
  `depcruise` and the validators run there, inside `pnpm check`. So an unused
  export, a wrong dependency direction or a type error can be committed, and is
  refused at the push.
- **Pre-commit excludes `mutate:foundations`.** It runs the mutation tests of
  `packages/foundations` alone, where a mutant the tests miss fails the gate. It is
  never cached and takes some seconds whatever a change touches, so the commit
  hook, which every commit waits for, does not run it. Pre-push runs it within
  `pnpm check`, and CI runs it in `unit-tests`.
- **Pre-commit formatting and markdownlint are staged-only**: pre-push, CI and
  `pnpm check` read every tracked file, while pre-commit limits these two checks
  to the staged files to keep the hook proportional.
- **No surface proves a clean rebuild.** `pnpm check` ran `pnpm clean` first until
  2026-10-05, to prove that the tree builds from a clean state. That guarantee is
  retired: `pnpm check` builds on whatever output and cache the tree holds.
- **SonarCloud is a remote quality surface**: Sonar analysis runs outside local
  hooks and is governed by the Sonar disposition policy. It is not reproduced
  by pre-push today.

### Verify vs Mutate

`pnpm check` verifies the working tree and does not clean it first. Its formatting, Markdown, and lint stages are verify-only:
`format-check:root`, `markdownlint-check:root`, and `lint`.

Pre-commit, pre-push, and CI also use check/verify-only commands. They never
mutate files. Developer fix workflows such as `pnpm make`, `pnpm fix`,
`format:root`, `markdownlint:root`, and `lint:fix` are explicitly mutating.

The design rule: **check surfaces verify; commands explicitly named as fix or
make surfaces may mutate.**

### Secret scanning scope

Each routine surface scans what is new to it: the commit hook what is staged and
the push hook the commits it sends, both with `pnpm agent-tools:secret-scan`, and
CI's `secret-scan` job the commits that a pull request or a push to `main` brings.
On a push that job also reads the last 50 commits on `main`'s own line, so that a
push whose run did not start, or whose scan did not succeed, is read by the pushes
after it.
The job installs no package before it scans, so its script,
`agent-tools/src/secret-scan/scan-new-commits.sh`, calls gitleaks itself, and
`validate-check-ci-parity` fails when that call has not the push hook's options
and git settings. The scans of the push hook and of CI also read what each
two-parent merge commit itself changed, pass git's `--text`, and refuse a merge of
three or more parents. The commit hook's scan has git show every staged file as
text. The configuration is the repository's own, `.gitleaks.toml`. In CI the job
also fails when the scan meets an error, when the start of the new commits cannot
be told, when there is no commit to read and in a shallow clone.

`pnpm check` scans nothing for secrets, and no hook, CI run or `pnpm check` reads
the whole history as routine. A push that cannot tell which commits are new says
so, and scans those that no remote-tracking branch of any remote has, which can be
more than it sends, or fewer. Three scripts read the whole history by hand, for
bootstrap, an audit, an upgrade of gitleaks or an exception that is removed or
narrowed: `secrets:scan` reads every commit reachable from `HEAD`, any branch or
any tag, `secrets:scan:all` the same commits with git's `--full-history`, and
`secrets:scan:all-refs` every ref.

### Pinned system binaries

Two gates run a system binary, not a package dependency: the secret scan runs
gitleaks and `lint:shell` runs shellcheck. CI installs each at a pinned version
and checks the sha256 of its release asset before extracting it, so the gate
runs the binary the repository chose:

- `secret-scan` installs gitleaks, its digest inline in
  `.github/workflows/ci.yml`.
- `static-checks` runs `.agent/setup/install-shellcheck.sh`, which holds a
  digest for each host it supports.

Locally, a contributor installs gitleaks as a prerequisite (README). The
shellcheck installer writes the ignored `.tools/bin` of each checkout, which
the gate runs before `PATH`, and the root `postinstall` bootstrap runs it
when `pnpm install` installs a checkout outside CI and Vercel, warning rather
than failing the install when it cannot. The bootstrap takes pnpm's dependency
bin directories off the installer's `PATH`, so no dependency bin runs in place
of a tool it calls. The installer pins each host's binary by sha256 as well as
its archive: it does nothing when `.tools/bin` already holds that binary, and
runs nothing there before checking it. A run that does not end in the pin
leaves no binary there. The gate asks the binary it runs for
its version and fails, naming the installer, when it is not the pin.

These downloads provision a tool before a check runs; neither is a check that
reaches a network to prove its claim, and the content pin fixes what they
deliver. ADR-161 §Provisioning is not a check, amended in lockstep, records why
such a step sits outside its boundary.

### Design principles

1. **Pre-push === CI is the target invariant** — pre-push and CI should run the same check set wherever the check is locally reproducible. A
   CI-only failure indicates an environmental or configuration issue,
   not a missing check, unless it is one of the checks that run only on
   GitHub, which must stay visible in this ADR:
   - `windows-basic`, which builds and unit-tests agent-tools on a Windows
     runner;
   - SonarCloud's analysis;
   - CodeQL's code scanning (`.github/workflows/codeql.yml`);
   - `dependency-review`, which needs the PR base/head diff and GitHub's
     dependency-graph API;
   - Vercel's deployment status, which its Git integration reports once the
     preview has built and deployed;
   - `preview-serves`, which probes a preview deployment once it is up
     (`.github/workflows/preview-serves.yml`);
   - the advisory `schema-drift` report.

   (`lint:shell` was a former exception; it is now at pre-push === CI parity —
   `.husky/pre-push` and `.github/workflows/ci.yml` both run it — and is no
   longer an open exception.)

2. **Pre-commit is light** — the secret scan of what is staged, the format and
   Markdown of the staged files, and the lint of the workspaces changed since
   `HEAD`. It runs no code generation, build, type-check, test, knip, depcruise
   or repository validator (the owner's ruling, §Rationale for exclusions).
3. **Pre-push is comprehensive** — secret scan of the pushed commits, the
   review cost gate, then the whole of `pnpm check`.
4. **`pnpm check` is the full aggregate** — every blocking check that runs
   locally on the tree, widget and a11y tests included. It does not clean first.
5. **No GitHub-only checks except those principle #1 names** — every other CI
   check is reproducible locally via pre-push, so a developer who passes
   pre-push knows those will pass (assuming equivalent environment).
6. **Check surfaces verify; explicit fix surfaces may mutate** — see
   §Verify vs Mutate above.

### Dependency vulnerability gate status

ADR-174 defines the dependency vulnerability policy. As of 2026-06-26 one
advisory slice of it is wired: the **dependency-review** gate
(`.github/workflows/dependency-review.yml`, `actions/dependency-review-action`),
which scans the **dependency diff a PR introduces** against the GitHub Advisory
Database and fails on `high`+ severity. ADR-161's third-party-vendor scope
permits it in the PR-check path (it calls GitHub's own dependency-graph API via
the run's `GITHUB_TOKEN`). It is **advisory** — not a required status check in
the `main` ruleset (ADR-204) — so it surfaces findings, and a PR comment on
failure, without blocking merge.

What remains future work: a **full dependency-tree audit** (the whole installed
graph, not only the PR diff) and any **blocking** disposition of high/critical
production-reachable findings per ADR-174. Until those land, do not claim a
blocking dependency-audit gate; the wired gate is the advisory PR-diff review
only. References to a full dependency audit in governance docs are policy
references, not evidence that CI runs one.

### Network-free PR-check boundary

ADR-161 remains binding: PR and push checks must not depend on live
**third-party-vendor** or schema network calls. Any schema drift check, full
dependency audit, or vendor CLI that reaches a third-party network belongs
outside PR/push checks unless this ADR and ADR-161 are amended together.

One such amendment is in force (2026-06-26, this ADR and ADR-161 amended in
lockstep): ADR-161's scope is stated as third-party-vendor networks, so the
dependency-review gate's call to GitHub's own dependency-graph API via the run's
`GITHUB_TOKEN` is permitted — it couples PR gating to no vendor beyond GitHub
itself, on which the Actions run already wholly depends. This is GitHub-first-party
only; a CI SonarCloud scanner or any other third-party call from the PR-check
path stays forbidden. See ADR-161 §Third-party-vendor scope: GitHub's own APIs.

### Trust model for `pull_request` workflows

A collaborator with push rights to this repository already holds every
permission a `pull_request` workflow in it can declare. Splitting a workflow
into a low-privilege compute job and a privileged publish job is therefore not
a security boundary against a same-repository collaborator. A code-scanning
finding, or a proposal to split a job for security, that rests on that split is
judged against this trust model.

The split remains a boundary against installed and fetched code (dependency
lifecycle scripts, the pull request's own scripts) and against pull requests
from forks; a finding or proposal on those grounds is judged on its merits,
and the existing splits stay.

## Consequences

### Positive

- Clear documentation of what runs where eliminates "CI" ambiguity.
- The coverage matrix makes gaps visible and auditable.
- Pre-push === CI means a CI failure is a diagnostic signal
  (environment/config), never "you didn't run that check", outside the
  checks that run only on GitHub (design principle 1).
- The verify-vs-mutate distinction is explicit and intentional.

### Negative

- Pre-push is slower than it was when it ran a subset of CI. Mitigation:
  Turbo caching makes repeated runs fast, and pushes are less frequent
  than commits.

## Implementation

- Pre-commit runs: the default-branch guard, then `secret-scan --staged`,
  `repo-check prettier-staged`, `repo-check markdownlint-staged` and
  `repo-check lint-changed` (Turbo `lint` over the workspaces changed since
  `HEAD` and their dependents).
- Pre-push runs, on a push that sends commits: the secret scan of those commits,
  the review cost gate, then `pnpm check` under a host gate slot.
- CI runs as parallel jobs gated by a `run-quality-gates` fan-in (a
  required status check; it fails unless every job succeeded — failed, cancelled,
  and skipped results all block — so each job blocks merge without a ruleset
  change): `secret-scan` (the new commits, with a pinned, checksummed
  gitleaks binary), `install` (warms the pnpm store cache so
  downstream jobs install offline), `static-checks` (`format-check:root`,
  `markdownlint-check:root`, `lint:runtime-only`, `lint:shell` after the pinned
  shellcheck install (§Pinned system binaries), `subagents:check`, `portability:check`,
  `repo-validators:check`, `docs-validators:check`, `skills:check`, `encoding:check`), `planning-ontology`
  (`planning-ontology:check`, below), `build` (`sdk-codegen` + `build`, warms the Turbo
  remote cache for pull requests; a push to `main` runs every Turbo task in full), `unit-tests` (`type-check`, `lint`, `test`, `mutate:foundations`), `knip-depcruise`
  (`knip:gate`, `depcruise`),
  `browser-tests` (the Playwright suites, with the browser download cached and
  keyed on the Playwright version) and `windows-basic` (agent-tools built and
  unit-tested on a Windows runner). `static-checks` also runs the agent-tools unit
  tests, whose suites read the repository's own Markdown. Two jobs are advisory:
  their verdict never fails them, so the fan-in blocks on them only when a job
  breaks: `schema-drift` (the upstream schema-cache drift verdict, computed under
  `contents: read`) and `schema-drift-status` (its informational commit status,
  published under `statuses: write` from a job that checks out and installs
  nothing, so no PR-controlled code ever runs beside the status token).
- A CI run that a push to `main` starts is its own, and no later push cancels or
  replaces it: the workflow's concurrency group is the commit's. On a pull request a
  newer push cancels the run of the one before.
- The matrix says "If changed" of `planning-ontology:check` in CI. The job runs on
  every pull request and every push to `main`, but on a pull request the cases of
  the planning ontology run again only when something that could change their
  result has changed, or when that cannot be ruled out. They are judged in shares,
  each on a runner of its own, and the fan-in needs every share. A push to `main` runs
  them in full, and each share that passes stores Turbo's local cache in GitHub's own
  cache. A pull request restores the newest store of each share, and Turbo replays the pass when
  the task's hash is the same. The cases run when a file that they read, a
  workspace package or a locked library that they use, or the Node version has
  changed, when `ci.yml` or the setup action has, and when no store is found. A
  pull request stores nothing.
- A changed plan is checked on every pull request, whatever `planning-ontology`
  replays. `validate-plans`, a leg of `repo-validators:check` in `static-checks`,
  holds the real plans to the rules of the planning ontology, and no cache replays
  its verdict. The older `*.plan.md` nodes, which the ontology does not describe,
  are held to their own schema there by `validate-plan-corpus`.
- On a Markdown-only pull request, one where every changed path is a Markdown
  (`.md`) file at any depth, CI runs only the gates that check Markdown:
  `secret-scan`, `install`, `static-checks`, `planning-ontology` and `change-scope`. The `change-scope`
  job computes the verdict from the merge commit's diff against the base tip;
  `build`, `schema-drift` and `windows-basic` need it and skip under that verdict,
  and `unit-tests`, `knip-depcruise`, `browser-tests` and `schema-drift-status`
  skip with them. The fan-in accepts each of those skips by the job's name and
  only under that verdict. Pushes to `main`, and any pull request with one path
  that is not Markdown, run every gate. The pre-push hook runs the whole set on
  every push it runs on. By the owner's ruling of 2026-12-23, a push of Markdown
  alone may skip it, with the secret scan and the review cost gate run by hand
  first (the `pr-lifecycle` skill, "A Markdown-only push"). A merge of the default
  branch without a conflict may be in it.
- `pnpm check` runs the full verify-only set; it does not clean first.
- `pnpm check:docs` runs root Prettier and Markdownlint checks plus
  `docs-validators:check`: the reference-direction, machine-local-path, lineage-name,
  Core ADR citation, Core heading, internal-link, cited-script, cited-path and
  patterns-index validators. It runs no builds, product tests,
  browser suites, or informational fitness reports.
- The internal-link validator checks every internal file and directory target, not
  only Markdown targets. It also enforces PDR-105's availability invariant: a
  tracked source cannot link to an untracked target, even when that target happens
  to exist in the current checkout. Checkout-local instance state is named as code
  and reached through a tracked contract or index.
- Coverage matrix maintained in this ADR and referenced from
  `docs/engineering/build-system.md` and `docs/engineering/workflow.md`.
- ADR-043 updated to reflect the drift-check-based freshness verification
  approach (replacing the `--only` build isolation).

## Change Log

| Date       | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-02-25 | Initial accepted version                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-04-02 | Added ADR-147 cross-reference, widget test rows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 2026-04-11 | Reconciled matrix with actual gate implementations. Rewrote principle #4 (pre-push === CI). Added verify-vs-mutate section. Changed secret scanning from full-history to branch-scope. Added sdk-codegen to CI Turbo invocation. Added subagents:check, portability:check, test:root-scripts, test:ui, test:e2e, smoke:dev:stub to pre-push. Removed --only from pre-push test:e2e. Updated rationale, consequences, and implementation to match.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 2026-04-11 | Promoted knip to all four gate surfaces (pre-commit, pre-push, CI, pnpm check). Added knip row to coverage matrix. Updated design principle #2 and implementation lists. Knip runs in ~2s so pre-commit speed is preserved.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 2026-04-12 | Promoted depcruise to all four gate surfaces. Added depcruise row to coverage matrix. 87 violations (44 circular deps, 43 orphans) resolved to 0. `no-orphans` promoted from `warn` to `error`. Depcruise runs in ~2s so pre-commit speed is preserved.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 2026-04-29 | **Pre-reconciliation findings preserved for audit** (graduated from `quality-gate-hardening.plan.md` body during 2026-04-29 deep consolidation pass). 2026-04-11 reconciliation resolved six matrix factual errors (CI included `test:e2e`/`smoke:dev:stub`/`test:ui` despite the ADR claiming exclusion; `pnpm check` used `secrets:scan` not `secrets:scan:all`; `markdownlint:root` and `lint:fix` were mutating, not check-only); prose drift in rationale/consequences/principle #4; ADR-147 contradiction on `test:a11y` (resolved by recording `test:a11y` as `pnpm check`-only with promotion in the quality-gate-hardening plan); and the verify-vs-mutate decision was codified as §Verify vs Mutate. Audit detail preserved at this Change Log entry; the plan-body restatement was retired in the same consolidation.                                                                                                                                                                       |
| 2026-05-04 | Removed `smoke:dev:stub` row from coverage matrix and pre-push/CI Turbo invocations. The smoke-tests directory, `smoke:*` scripts, and `vitest.smoke.config.ts` were retired. Coverage previously held by the dev-server-boot smoke check is now provided by the in-process invariant test (`apps/oak-curriculum-mcp-streamable-http/src/dev-boot-without-observability.integration.test.ts`); broader real-IO coverage moves to a frozen IO Inventory plus a `no-real-io-in-tests` ESLint rule.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-05-10 | Added visible rows/notes for `lint:shell`, SonarCloud, dependency vulnerability policy, and ADR-161 network-free PR-check interaction. This records current drift without over-claiming local gate parity.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-06-05 | Owner-directed fresh speed/safety re-decision of the pre-commit surface (Lanternlit curation pass). Found the live `.husky/pre-commit` hook had drifted from this ADR: it omitted knip + depcruise (mandated here) while adding build + repo-validators + lint:shell. Added knip + depcruise to the hook (the omission let unused-code and dependency-direction defects slip to pre-push, as when tsx-spawned validator entries reached `main` unregistered in `knip.config.ts`). Corrected the matrix pre-commit cells for `build`/`repo-validators`/`lint:shell` (`--` to `Yes`) and `sdk-codegen` (to `via build`) to match the hook. Retired the "no builds at pre-commit" rule: Turbo caching makes build sub-second when warm (~0.75s cached for build+type-check+lint+test) and type-check requires `^build`; knip ~1.7s, depcruise ~1.9s. Updated design principle #2, the exclusion rationale, and the Implementation pre-commit list.                                                         |
| 2026-07-21 | AIP-165 reconciliation: added `skills:check` and `encoding:check` rows and brought both to pre-push === CI parity (`skills:check` was `pnpm check`-only — the gap through which the wrap-family adapter drift merged CI-green; `encoding:check` ran at pre-push but not CI). Corrected four stale CI cells (`test:a11y`, `test:widget`, `test:widget:ui`, `test:widget:a11y` — all run in the CI browser-tests job since the workflow split). Updated the pre-push and CI implementation lists to match the live hook and workflow, including recording the already-live pre-push `encoding:check` leg the list omitted.                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-06-26 | Added the `dependency-review` row to the coverage matrix (CI-only, PR-advisory). Recorded the now-wired advisory dependency-review gate in §Dependency vulnerability gate status, and ADR-161's third-party-vendor scope refinement in §Network-free PR-check boundary (this ADR and ADR-161 amended in lockstep, as both require). Named dependency-review as a standing CI-only parity exception in design principle #1 alongside SonarCloud. The gate is advisory — not a required status check in the `main` ruleset (ADR-204). A full dependency-tree audit and blocking disposition per ADR-174 remain future work.                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-06-26 | CI restructured from one serial `run-quality-gates` job into parallel jobs (`secret-scan`, `install`, `static-checks`, `build`, `unit-tests`, `knip-depcruise`, `browser-tests`) gated by a `run-quality-gates` fan-in aggregator that reuses the existing required-check context (no ruleset change; every job blocks merge transitively). Updated the §Implementation CI bullet to describe the structure. The check SET is unchanged. New caching: an `install` job warms the pnpm store cache so downstream jobs install offline (no cold-start network stampede); the `build` job warms the Turbo remote cache; Playwright browsers are cached on the lockfile hash; gitleaks moved from a per-run Docker pull to a version- and SHA-256-pinned binary. Not addressed here (pre-existing #230 drift): the matrix still shows `test:widget*`/`test:a11y` as `pnpm check`-only though CI has run them since #230, and pre-push does not run them — a pre-push≠CI parity gap to reconcile separately. |
| 2026-07-15 | Added the focused, verify-only `pnpm check:docs` aggregate for general documentation work. It composes root Prettier and Markdownlint checks with the documentation validator collection, while builds, product tests, browser suites, specialised-surface validators, and informational fitness reports remain outside this focused boundary. Reconciled adjacent stale `pnpm check` claims with executable truth: the full check uses verify-only format, Markdown, and lint commands and has no `doc-gen` stage.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-07-15 | Expanded internal-link validation from Markdown-file targets to every internal file and directory target, and made tracked-source to untracked-target references blocking under PDR-105's availability invariant. Removed checkout-local collaboration state from the stable-address allowlist and repaired the live documentation estate.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-07-20 | knip invocation replaced by `pnpm knip:gate` (`repo-check knip-gate`) on all four surfaces (pre-commit, pre-push, CI `knip-depcruise` job, `pnpm check`). knip exits 0 after a swallowed per-workspace config-load crash (F-147), so a crashed analysis could read as a pass; the gate wrapper re-runs knip, detects the crash-class output, and fails. The check SET is unchanged — this hardens the existing knip row's invocation.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 2026-09-04 | Added the `schema-drift` row (pre-push advisory under `\|\| true`; CI advisory) and recorded the advisory pair `schema-drift` / `schema-drift-status` as the first `ci.yml` jobs deliberately outside the `run-quality-gates` fan-in (MCP-626: the drift verdict now renders on the step summary, a warning annotation, and an informational commit status published from a job that runs no PR-controlled code). Named two consequences as follow-ups: the check-CI parity validator's every-job-gates premise, and PR-watch tooling reading an advisory red row as blocking. The gate SET is unchanged.                                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-09-28 | `lint:shell` became the pinned shellcheck gate (`repo-check shellcheck-tracked`) over every tracked shell script outside the vendored skills `skills-lock.json` pins, and CI's `static-checks` installs the pin by sha256 before it runs (the gate landed with its installer and CI step; this entry records it). Added §Pinned system binaries: the pattern the gitleaks and shellcheck gates share, and ADR-161 amended in lockstep (§Provisioning is not a check) to record why their downloads sit outside its boundary. Named `lint:runtime-only` in the CI bullet, where static-checks already ran it. The gate SET is unchanged.                                                                                                                                                                                                                                                                                                                                                                 |
| 2026-09-29 | The root `postinstall` bootstrap runs `.agent/setup/install-shellcheck.sh` when `pnpm install` installs a checkout outside CI and Vercel, so a new checkout or worktree has the pinned shellcheck whichever setup path its reader followed. The installer does nothing when `.tools/bin` holds the pinned binary, known by its sha256, runs nothing there before checking it, and leaves no binary there from a run that does not end in the pin; the bootstrap takes pnpm's dependency bin directories off its `PATH`; a failed download warns and the install goes on, since the gate still refuses without the pin. CI keeps its explicit static-checks step, and the other CI jobs download nothing. The gate SET is unchanged.                                                                                                                                                                                                                                                                     |
| 2026-11-12 | `browser-tests` skips on a docs-only pull request (every changed path a Markdown file under `.agent` or the root `docs` folder), by the owner's ruling of 2026-11-12. A new `change-scope` job computes the verdict from the merge commit's diff against the base tip and joins the fan-in; `run-quality-gates` accepts the skipped `browser-tests` result only when that verdict is true. Pushes to `main`, and any pull request with one path outside the definition, run every gate.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 2026-12-16 | Added `mutate:foundations` to `pnpm check` and to the CI `unit-tests` job: the mutation tests of `packages/foundations`, with its threshold at 100. The mutation tests of every other workspace stay on demand and gate nothing.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-12-17 | A Markdown-only pull request (every changed path a `.md` file, at any depth) runs only the Markdown gates in CI: `secret-scan`, `install`, `static-checks` and `change-scope`. `build`, `schema-drift` and `windows-basic` need `change-scope` and skip under its verdict, and the jobs that need them skip with them; `run-quality-gates` accepts each skip by job name only under that verdict. `static-checks` gains the agent-tools unit tests, which read the repository's Markdown. Corrected the record of the `schema-drift` pair: both are in the fan-in's needs and advisory because their verdict never fails them. Pushes to `main` and pre-push run every gate.                                                                                                                                                                                                                                                                                                                            |
| 2026-12-21 | Added §Trust model for `pull_request` workflows: a collaborator with push rights already holds every permission a `pull_request` workflow can declare, so a compute and publish job split is not a security boundary against a same-repository collaborator. First recorded from a review finding of 2026-09-06.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-12-23 | Corrected the whole record, which had not followed the light-commit, full-push change of 2026-10-05 (the owner's rulings of 2026-09-12 and 2026-10-04). Pre-commit runs only the staged format and Markdown checks and the lint of changed workspaces: `sdk-codegen`, `build`, `type-check`, `test`, `knip`, `depcruise`, `repo-validators` and `lint:shell` do not run there, and the 2026-06-05 case for running a build, knip and depcruise at commit is retired. Pre-push runs the whole of `pnpm check`, so the widget and a11y tests run there too, and it no longer runs the schema-drift advisory. `pnpm check` runs no `clean`, so the clean-rebuild guarantee is retired. Added the rows `docs-validators`, `lint:runtime-only`, review cost gate, `windows-basic`, CodeQL, Vercel deployment and `preview-serves`, and named every check that runs only on GitHub in design principle 1. This entry corrects the record; it changes no gate.                                                 |
| 2026-12-23 | A push whose every file is Markdown may skip the pre-push hook, by the owner's ruling of that day, with the secret scan and the review cost gate run by hand before it. The CI gate set is unchanged.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 2026-12-23 | A push of Markdown alone that skips the pre-push hook may also hold a merge of the default branch, by the owner's ruling of that day, when the merge had no conflict, nothing was edited in it and the branch itself changes only Markdown. The CI gate set is unchanged.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-12-23 | Restated §Secret scanning scope: `secrets:scan` reads every commit reachable from `HEAD`, a branch or a tag, each two-parent merge's own changes included, and CI's `secret-scan` fails when the scan meets an error or reads no commit.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-12-23 | Added `planning-ontology:check` to `pnpm check`, and to CI as a job of its own, `planning-ontology`: the cases of the planning ontology and its list of themes. In `static-checks` the run took the job past its limit of ten minutes. The job runs on a Markdown-only pull request too, since the cases and the list are Markdown.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-12-24 | The pre-commit hook scans what is staged for secrets, by the owner's word of that day: a finding, a scan error or a missing `gitleaks` refuses the commit.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-12-24 | The options of the secret scans are stated in full.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-12-24 | Every secret scan of commits refuses a merge of three or more parents, and no scan heeds a comment that asks gitleaks to leave a line out.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-12-27 | In CI a pull request no longer runs the cases of `planning-ontology:check` when nothing that they read has changed since a pass on `main`: it replays that pass from GitHub's own cache. A push to `main` runs them in full and stores the pass. The human engineer agreed that day that a pull request runs them only when the rules or their code change, and that each push to `main` goes on running them, as long as a changed plan is itself held to the ontology, which `static-checks` does on every pull request. The check set is unchanged.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 2026-12-27 | No routine gate scans the whole history for secrets, by the human engineer's ruling of that day: one such scan is enough, and there have been many. `pnpm check` loses its leg `secrets:scan`, and CI's `secret-scan` job its scan of every commit reachable from the checked-out one, with the install of pnpm and Node that it needed. The job now scans the commits that a pull request or a push brings, calls gitleaks as the push hook does, and fails when it cannot tell which commits they are. On `main` a run no longer waits for the one before it, so that none is dropped when a newer push comes, and it reads the last 50 commits on `main`'s own line too, in case a push had no run or its scan did not succeed. The scans of the commit and push hooks are unchanged. `secrets:scan`, `secrets:scan:all` and `secrets:scan:all-refs` stay, for use by hand.                                                                                                                          |
| 2026-12-28 | In CI the cases of `planning-ontology:check` are judged in four shares, each on a runner of its own, since one runner no longer ended them in its fifteen minutes. A share fails unless it judged each of its own cases once, the fan-in needs them all, and each has a store of its own. When the cases run is unchanged, and so is `pnpm check`, which runs them whole.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
