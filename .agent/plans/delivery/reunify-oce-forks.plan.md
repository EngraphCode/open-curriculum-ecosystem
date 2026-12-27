---
id: reunify-oce-forks
node_type: delivery
name: Reunify the OCE forks
overview: Merge the Engraph fork's default branch into Oak's main by one merge commit, then return the fork to a plain mirror of Oak.
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: organisational-identity-below-the-tree
impact_areas:
  - practice-and-estate
  - served-surface
tickets: []
depends_on: []
last_updated: 2026-12-27
---

# Reunify the OCE forks

## Goal

Oak's `main` holds all the work done on the Engraph fork, by one merge commit, and the fork goes
back to being a plain mirror of Oak: one line of development again.

## User groups and value

- **People using Oak's MCP service**: the fork's fixes reach production at Oak's next release.
- **Oak's contributors and agents**: one tree, carrying the fork's tooling, Windows support and
  fixes, with nothing left to reconcile.
- **The owner**: one line to run, with no carriers or syncs.

## Mechanism

- **One merge commit** of `engraph` into Oak's `main`, through one pull request
  (oaknational#1023, branch `reunify-oce-forks`). Oak's `main` is an ancestor of `engraph`, so the
  merge has no conflicts and its tree is `engraph`'s tree; a newer Oak release goes into `engraph`
  first, through the cross-fork integration guide. Merge commits only: no squash, no rebase, and no
  staged slices, which would give the same tree with more CI runs and releases.
- **The head branch lives in Oak's repository**, pushed by Oak's bot, because a pull request from a
  fork gets no secrets and two of Oak's required checks (SonarCloud and Vercel) need them.
- **Oak's checks on the draft are the preparation list.** Fixes land on `engraph` and reach the
  draft by merging `engraph` into its branch.
- **After the merge** the fork's `upstream` branch, named by `UPSTREAM_MIRROR_BRANCH`, is its
  mirror of Oak's `main`, the carrier is off, and the mirror workflow keeps the mirror current. That
  workflow stays in the tree: scheduled workflows run only from the default branch, and on Oak its
  job is skipped. Oak's workflow triggers carry no `engraph` entry.

## Acceptance criteria

1. `engraph`'s tip at the switch is an ancestor of Oak's `main`. Proof: `repo-safe`,
   `git merge-base --is-ancestor`, recorded on the pull request.
2. Oak's required checks (CodeQL, SonarCloud Code Analysis, run-quality-gates, Vercel) pass on the
   pull request. Proof: `repo-safe`, the checks.
3. Oak's release after the merge deploys the MCP service and it stays healthy. Proof:
   `owner-held`, the deployment and its error reports, read by a seat at the owner's word and
   recorded in the thread record.
4. The fork's mirror branch equals Oak's `main`, with the carrier off. Proof:
   `owner-held`, the fork's settings and variables read through the API by a seat at the owner's
   word and recorded in the thread record.

## Todos

1. One `engraph` pull request clears what Oak's first checks named and re-trues the doctrine:
   - a default case in `refuse-commit-on-main.sh`, the two Critical shell findings;
   - the schema-drift commit status no longer carries upstream text, which removes CodeQL's
     network-to-file finding (the disposition policy fixes rather than dismisses it);
   - the Turbo team leaves `turbo.json` for each checkout's own setting;
   - the downstream-writes rule and the identity node match the owner's words of 2026-11-02 and
     2026-11-09.
2. Merge `engraph` into `reunify-oce-forks`; Oak's checks run again.
3. The S4036 criterion for `agent-tools/`, which covers all 30 sites of the first run, is saved on
   both SonarCloud projects (the owner, 2026-11-11). Done: the analysis of 2026-11-12 on
   `reunify-oce-forks` raises no S4036 issue (30 before), and the SonarCloud gate passes.
4. The owner ends the exploratory status (the first gate). The description gains one upgrade note:
   each Oak checkout recreates `.github/merge-bot.json` from `.github/merge-bot.json.example`, and
   Oak's CI reaches the Turbo cache through the `TURBO_TEAM` variable and its OIDC policy, not a
   `TURBO_TOKEN` secret. The note is posted as a comment on the pull request (2026-11-11), and
   every required check passes (2026-11-12). The seat reports it ready; the owner alone executes the merge (owner,
   2026-11-11), never a seat, the door or any automation. Done: marked ready on 2026-11-16 and
   merged on 2026-11-18 as `dae303661`; GitHub records the merge by another Oak account.
5. Watch Oak's release and the deployed service. Done: v1.187.0 was released on 2026-11-18 at
   13:23Z and the deployed service answered healthy; criteria 1 to 3 are met.
6. The fork after the merge. `engraph`'s tip is an ancestor of Oak's `main` (criterion 1).
   - The fork's default branch is `main`, where its pull requests merge. The ruleset
     "integration branches" covers `main` and `engraph`, and requires a pull request and the
     `run-quality-gates` check.
   - The fork's mirror of Oak's `main` is its `upstream` branch, named by the repository variable
     `UPSTREAM_MIRROR_BRANCH`. `UPSTREAM_MIRROR_ENABLED` is `true`, so the mirror workflow keeps
     it current, and the ruleset "mirror branch: fast-forward only" covers `refs/heads/upstream`.
   - The carrier is off: `UPSTREAM_CARRIER_ENABLED` is `false`.
   - The Release workflow is disabled on the fork.
   - `engraph` stays on the fork, by the owner's decision of 2026-11-20: "leave the engraph branch
     on the engraph fork".
   - Oak's `ci.yml`, `codeql.yml` and `dependency-review.yml` carry no `engraph` trigger
     (oaknational#1034). The carrier and mirror workflows stay in the tree: each job is gated on
     its variable and exits on a repository that is not a fork.
   - Each local checkout is re-pointed on the owner's word: its remotes, its default branch and
     the commit identity it uses. Those bindings belong in the operator profile.

## Fork-only values that must not reach Oak

Kept at the owner's request (2026-11-13), so that a value naming the fork's own services does not
travel to Oak with the merge. The check when reporting ready:
`git grep -i engraphcode reunify-oce-forks -- .sonarlint/connectedMode.json .vscode/settings.json`
finds nothing. It names the branch, so it reads the committed tree and not the working files,
and it reads the two live configuration files only, because this record names the values itself.

- **The fork's programme notice.** A block headed "Engraph OCE programme" sat at the top of
  `README.md`, `VISION.md` and `CONTRIBUTING.md`; the orientation skill routes readers and
  connected assistants to the first two. It is removed on `engraph`. The second check when reporting ready:
  `git grep -n "Engraph OCE programme" reunify-oce-forks -- README.md VISION.md CONTRIBUTING.md`
  finds nothing.
- **Committed, and removed by oaknational#1034:** the `[main, engraph]` branch filters in
  `.github/workflows/ci.yml`, `codeql.yml` and `dependency-review.yml`. They are inert on Oak,
  which has no `engraph` branch.
- **Committed, and correct for Oak:** `.sonarlint/connectedMode.json` and the
  `sonarlint.connectedMode.project` entry in `.vscode/settings.json` name Oak's SonarCloud
  organisation (`oaknational`) and project (`oaknational_oak-open-curriculum-ecosystem`) on
  `engraph`, on the fork's `main` and on Oak's `main`.
- **Uncommitted in the primary checkout on 2026-11-13, never to be staged:** edits to those two
  files that swap in the fork's organisation (`engraphcode`) and project
  (`EngraphCode_open-curriculum-ecosystem`). Which tool wrote them is not known. The branch for
  Oak is built from the fetched `engraph` ref, so a working-tree edit cannot reach it unless
  someone commits it.
- **Not a fork value:** the `enabledPlugins` and `skillOverrides` blocks in
  `.claude/settings.json` name no organisation or project. On `engraph` the `enabledPlugins`
  block matches Oak's `main` (seven official plugins, the owner's choice of 2026-11-15), so the
  merge leaves it unchanged for Oak. The merge removes the `skillOverrides` block from Oak: four
  of its entries name Vercel plugin skills, which the setting cannot affect, and the other
  thirteen name skills this repository does not carry. The owner chose on 2026-11-15 to delete
  it.
- **Names in test data and records, not live configuration:** `engraph` and `engraphcode` in
  agent-tools tests, the pull-request tally fixtures and the operator-profile scope key
  `engraphcode--open-curriculum-ecosystem`.

## Before the next return to Oak

The merge that this plan was written for is done (Todos 4 and 5). A later return of the fork's work
to Oak's `main` has no plan yet. Whoever writes one takes this criterion in, and this page stays out
of the archive until a later plan has done so:

> Before the pull request to Oak's `main` is merged, every tool of
> `apps/oak-curriculum-mcp-streamable-http` is called with the same arguments on production (record
> its release, and whether Oak's `main` has moved past it) and on the branch's preview, and the
> answers are compared, once made comparable as step 3 of the method in the report below says. They
> are the same, but for the preview's own address in `download-asset` links. Any other difference,
> or a tool on one side only, goes to the human engineer, who decides before the merge.
>
> The human engineer, or a person they name who has an account there, signs in on the preview
> (development Clerk instance) as the
> [manual UAT guide](../../../apps/oak-curriculum-mcp-streamable-http/docs/manual-uat-guide.md)
> says, and calls `get-key-stages`; it returns the key stages. Whoever carries the pull request
> makes the comparison and records both results on it.

What there is for the criterion:

- **No program that compares the answers was found on 2026-12-27.** Nothing is built for it before
  that return is planned.
- **The method to repeat is in the
  [report of 2026-11-16](../../reports/reunification-production-preview-consistency-2026-11-16.md),**
  made before the merge of 2026-11-18. The same 62 calls, at least one for each of the 38 tools,
  went to production and to the preview with the command line of `@mcpjam/cli`; the answers were
  made comparable and compared byte by byte. 60 were identical, and the other two were explained.
  The report gives the commands, the arguments and each result. It names no script that ran the
  calls or compared the answers, and the raw answers were not kept.
- **Each call needs a credentials file, one for each server.** Make it with
  `pnpm exec mcpjam oauth login --url <server> --credentials-out <file>`, where a person with an
  account on that server signs in. The file holds a secret and is kept out of the repository: git
  ignores it under the name `.agent/state/<name>-credentials.json`. The report used `@mcpjam/cli`
  6.3.1, and the repository now pins 7.2.0, so read each command's `--help` before you repeat it.
- **`pnpm mcp:conformance --drive` does a part of it.** It calls each read-only tool of one server
  once, with only the required arguments and their advertised examples, skips a tool that has no
  such example, and keeps each raw answer. It compares no two servers.

## Out of scope

- Moving `gitleaks` and the smokes' shell to by-name calls: ordinary Oak work after the merge.
- The no-throw remediation the owner deferred until this merge: its own lane afterwards.
- Oak's open pull requests by other authors: they merge `main` in afterwards.
