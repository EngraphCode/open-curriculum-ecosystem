---
name: oak-update-dependencies
description: Update npm dependencies by the least mechanism that binds, or run the whole-estate pass. Use for adding a dependency, an advisory, a sweep, a forced bump or bringing all to latest. Not for routine GitHub Actions bumps; never a Dependabot npm PR.
---

<!-- Generated from `.agent/skills/update-dependencies/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Update Dependencies

## Applicability

Update npm dependencies deliberately — summon on "dependabot alert", "pnpm audit findings", "raise a security floor", "dep sweep", "bump a dependency", "pnpm override", or any advisory/currency/forced-bump trigger. Core is the mechanism-decision tree (in-range lockfile refresh → package.json bump → override floor, in that order; existing floors are RAISED, never twinned) plus a verification tail proving floors bind and the fix survives a lockfile rebuild. Do NOT use for github-actions version bumps (Dependabot owns those), and never accept a Dependabot npm PR (npm updates land by agent-run sweeps). Failure shapes it prevents: an open floor silently adopting an unreviewed major; loosening or removing a floor to make install pass; crossing a hold that still stands (live list in build-system.md); hand-editing pnpm-lock.yaml; trusting one advisory instrument's count as the whole picture.

**Governance**: the knowledge home is
[`docs/engineering/build-system.md` §Dependency updates](../../../docs/engineering/build-system.md)
— agent-run sweeps not Dependabot-npm, the holds and their
lift conditions, the `minimumReleaseAge` mechanism. This skill is the
summonable routing: the decision tree, the verification tail, and the
failure shapes, applied at the moment a trigger fires. Sibling maintenance skills,
where the host carries them (OCE: `update-upstream-api-spec`,
`update-bulk-download-schema`).

## Use When

- A security advisory fires (Dependabot alert, `pnpm audit` finding, a
  disclosure wave) touching any resolved package.
- A routine currency sweep is due (`pnpm -r outdated` backlog).
- Work on a feature adds a package or changes its range.
- A consumer forces a bump (peer conflict, needed feature, upstream
  requirement).
- The owner asks to bring the whole estate to latest, to clear the audit
  or the Dependabot findings across it, or to reopen a dependency-currency
  lane: that is the whole-estate pass, below.

Not for: a routine GitHub Actions bump (`.github/dependabot.yml` owns
those; the whole-estate pass alone verifies and refreshes the SHA pins);
the held majors' lift decisions (those are owner/ADR moments — this
skill STOPS at them and surfaces).

## Where the rest is

Sort each update into its sign-off class before you make it
([the four classes](../../../docs/engineering/production-change-sign-off.md)). A
dependency on an authentication, privacy or request-path boundary is class C
whatever its size: a specialist reviews it first, and then it waits for the
owner's go-ahead on its own pull request.
A major on a production path is class D: raise it on a ticket (on the Engraph
fork, a plan node, as
[`ticket-management`](../../../.agent/skills/planning/ticket-management/SKILL-CANONICAL.md#no-tickets-on-the-engraph-fork)
says) with the evidence (what breaks, which call sites, what would prove it).
Do not start it, in a working tree either, until the human engineer has decided
what it needs; that they asked to be rid of a fault is not that decision.

**Classify by actual call sites, never by reputation.** Before assigning a
dependency to the low-risk tier, grep its imports and ask: does this touch
emission, generated output, a data pipeline, or a product runtime? (Worked
instance: prettier looked like dev tooling but formats emitted code at
runtime.)

Every pull request this skill produces reads the first file. Read the file for the point you are at, in full, before acting at that point.

| Read | When |
| --- | --- |
| [`references/verification-tail.md`](../../../.agent/skills/update-dependencies/references/verification-tail.md) | Before the pull request opens, once the cure resolves: this is "the verification tail" the core names, required for every pull request. It holds the cure-outcome proof, the audit recount, the lockfile diff, rebuild survivability, the sign-off class the PR body states (a class C cure waits for the owner), and the draft and its labels. Also when a wave is split into several PRs, and for this skill's related records |
| [`references/override-floors.md`](../../../.agent/skills/update-dependencies/references/override-floors.md) | Before you add, raise, cap or retire an override floor: when steps 1 and 2 do not cure the package, and when it already has a floor |
| [`references/release-age.md`](../../../.agent/skills/update-dependencies/references/release-age.md) | When the target was published more recently than `minimumReleaseAge` allows, when an install refuses a version for its age or offers to approve it, and before a currency sweep or a whole-estate pass ends |
| [`references/uncured-and-reachability.md`](../../../.agent/skills/update-dependencies/references/uncured-and-reachability.md) | When no published version cures the finding, before a finding is left as a residual, and before you write that a package is or is not reachable |
| [`references/external-projects.md`](../../../.agent/skills/update-dependencies/references/external-projects.md) | When the project to update is outside this estate, before running any package-manager command in it |
| [`references/manager-commands.md`](../../../.agent/skills/update-dependencies/references/manager-commands.md) | In such a project, when you run a manager's command by hand or read the exit code of `scripts/check-package-deps.py` |
| [`references/whole-estate-pass.md`](../../../.agent/skills/update-dependencies/references/whole-estate-pass.md) | Before starting a pass over the whole estate: its ground rules, and the end agreed with the owner before the first cycle |
| [`references/whole-estate-triage.md`](../../../.agent/skills/update-dependencies/references/whole-estate-triage.md) | In the pass, before its survey: steps 1 to 3, the survey, the holds and the triage |
| [`references/whole-estate-cycles.md`](../../../.agent/skills/update-dependencies/references/whole-estate-cycles.md) | In the pass, before the first cycle; in any update, when a bump fails its proof: step 4, and failure handling |
| [`references/whole-estate-close.md`](../../../.agent/skills/update-dependencies/references/whole-estate-close.md) | In the pass, once the direct bumps are done: steps 5 to 7, the audit, the GitHub Actions pins and the close |

## The whole-estate pass

Read [`references/whole-estate-pass.md`](../../../.agent/skills/update-dependencies/references/whole-estate-pass.md)
in full before starting one. Inside the pass, each package still moves by
the mechanism-decision tree below and is proved by the verification tail.

## Step 0 — The census (always, before any edit)

1. `pnpm audit --json` AND `pnpm audit --prod --json` — capture both to
   files on first run. `pnpm -r outdated` (exits 1 whenever anything is
   outdated — in-band signal, not failure). Verify the
   survey actually covered the workspace ROOT: confirm a root-only dependency
   appears in the outdated table (pnpm major/config differences can exclude the
   root from recursive commands — where it is missing, add
   `--include-workspace-root` or run a second survey from the root manifest).
2. **Instruments disagree by design**: Dependabot alerts, `pnpm audit`
   full scope, and `--prod` scope each see different sets (worked
   instance, OCE 2026-08-11: Dependabot 8 vs audit 12/11 — audit saw two
   highs Dependabot lagged on). Reconcile counts; done-when is EVERY
   FINDING RECONCILED on every instrument — cured, or documented as an
   explicitly owner-accepted residual with its lift condition; a
   HIGH/CRITICAL one in a production-reachable dependency needs more, so read
   [`references/uncured-and-reachability.md`](../../../.agent/skills/update-dependencies/references/uncured-and-reachability.md)
   before leaving any.
   One instrument's zero is never done, and forcing an incompatible
   version to make a census read zero is the failure, not the cure.
3. **Diff the live advisory set against the existing override floors.**
   Floors drift silently between sweeps (worked instance, OCE 2026-08-11:
   three floors sat one micro-version below freshly-patched releases).
   This drift-check is the standing refresh loop; it fires on every
   summon, whichever door opened it.
4. Per advisory package, first-hand: `pnpm why -r <pkg>` (the real
   chains), direct-vs-transitive (`grep` the manifests), the patched
   version's PUBLISH DATE (`pnpm view <pkg> time`), and whether the
   parent's declared range admits the patch.
5. **Capture the baseline → bump → prove against it.** What the baseline is
   depends on the surface: for emission/output cycles with committed fixtures,
   the fixtures already ARE the pre-bump baseline (the suites failing loud on
   drift is the byte-identical proof — never regenerate-and-accept a fixture
   without reading the diff); for surfaces with NO committed fixture (CLI
   `--help` and parse output, generated artefacts outside the fixture tree),
   run the pre-bump command and save its output to scratch first, then diff
   the post-bump run against that capture firsthand.

## The mechanism-decision tree

Work per PACKAGE (advisories group by package lineage, not alert), in
preference order — the first mechanism that cures TREE-WIDE wins. One
invariant rides ABOVE the order: when the package already carries an
override floor, the curing change also raises that floor to the
patched version, and the comment's removal threshold with it (or
retires the floor when its removal conditions are met),
WHICHEVER step cures resolution — terminating at steps 1–3 with a
stale floor standing recreates the drift the opener's drift-check
exists to catch, and the verification tail's `pnpm why` proves only
the selected version, never the floor:

1. **Direct dependency, declared range admits the target** →
   `pnpm update -r --no-save <pkg>` (the in-range, lockfile-only
   refresh; `--no-save` — "Don't update the ranges in package.json" —
   verified present in pnpm 11.20's own help. WITHOUT the flag,
   `pnpm update` SAVES manifest ranges by default: the caret-minima
   rewrites on the 2026-08-11 wave, e.g. ^1.62.0→^1.62.1, are that
   default in action. Assert scope with `git status` after either
   form). Edit the `package.json` range only when the range does NOT
   admit the target — then the manifest edit IS the intended record,
   not churn.
2. **Transitive with a DIRECT parent whose bump re-resolves it** →
   refresh the parent with the same discipline as step 1
   (`pnpm update -r --no-save <parent>` when the declared range
   already admits the curing release; edit the manifest only when it
   does not). Verify the cure is
   tree-wide: a direct-parent bump creates a fresh node whose subtree
   resolves newest-in-range, but TRANSITIVE instances of the same
   parent keep their old pins and their vulnerable subtrees (worked
   instance, OCE 2026-08-11: a direct postcss bump left transitive postcss
   nodes still carrying vulnerable nanoid).
3. **Transitive, no full parent route** → `pnpm-workspace.yaml`
   override floor. Read [`references/override-floors.md`](../../../.agent/skills/update-dependencies/references/override-floors.md)
   first: a name-targeted `pnpm update` exits 0 here and changes nothing.
4. **A floor already exists for the package** → RAISE it in place,
   never add a twin entry, as the same file says.
5. **Bound every floor that could coerce**, below the next major or to the
   consumed line, as the same file says.
6. **The fix crosses a hold** (build-system.md §Dependency updates
   carries the LIVE list, each with its lift condition or raising
   proof; read it, never a remembered copy) → for a held major, STOP
   and surface: its lift is an owner decision. Raise an exact pin or
   the held minor only when its recorded lift condition is met or its
   raising proof passes, and show that in the PR; otherwise STOP and
   surface. The record governs, never the sweep.
7. **The target version is younger than the configured
   `minimumReleaseAge` floor** (read the value from
   pnpm-workspace.yaml) → the resolver may SILENTLY pick an older version,
   exit 0. Read [`references/release-age.md`](../../../.agent/skills/update-dependencies/references/release-age.md).
   Decline an install's offer to approve the young version. Wait the
   floor out, or make a deliberate `minimumReleaseAgeExclude` entry as its
   own reviewed decision — never a workaround.
8. **The advisory's patched version does not exist for the resolved
   line** → verify before promising a cure: `pnpm audit`'s
   `patched_versions` can name a version that was never published. Do not
   force. Read
   [`references/uncured-and-reachability.md`](../../../.agent/skills/update-dependencies/references/uncured-and-reachability.md).

Traps that ride the mechanisms: `pnpm update` SAVES manifest range
changes by default — assert the intended file scope with `git status`
after every update command; any grep-based verification must use POSIX
classes (`[[:space:]]`), because BSD grep silently mismatches `\s` and
a zero-match sweep reads as a confirmed negative.

Move packages by name. An update over the whole workspace with exclusions,
and an update to latest of named packages, both re-resolve transitive
dependencies beneath packages they were not asked to move; an in-range
update of named packages, and a major raised in the manifest followed by a
plain install, leave the other subtrees as they were (measured 2026-12-07:
an update to latest of seven tools moved a production SDK the pass was
holding). The check is the dependency closure of each held or excluded
package in the lockfile, compared before and after; the command's own
output does not show the move.

## Failure shapes this skill exists to prevent

- Accepting a Dependabot npm-ecosystem PR (it regenerates the
  whole lockfile with its own resolver, which is not known to honour
  `minimumReleaseAge`, and CI's install refuses a lockfile that does
  not; the alerts stay on, the PRs do not).
- An unbounded floor adopting the next major unreviewed.
- Loosening, removing, or twinning a floor to make install pass.
- Crossing a hold that still stands.
- Hand-editing `pnpm-lock.yaml` (it is pnpm-generated, only).
- Reading one instrument's zero as done (audit-prod clean while
  Dependabot still shows open alerts, or vice versa).
