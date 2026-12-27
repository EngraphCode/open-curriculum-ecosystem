# The whole-estate pass: the cycles

Part of [the `update-dependencies` skill](../SKILL-CANONICAL.md), and of [the pass](whole-estate-pass.md), whose ground rules hold at every step. Read this before the first cycle, and when a bump fails its proof.

## 4. Execute cycles

For each cycle: **capture the baseline → bump → prove against it → one
commit** with the proof stated in the body. The capture step comes BEFORE
`package.json` is touched or the install runs — a comparison whose baseline
is recorded after the mutation proves nothing (the
capture-before-mutate ordering of castr's PDR-097). What the baseline is depends on the surface: for
emission/output cycles with committed fixtures, the fixtures already ARE
the pre-bump baseline (the suites failing loud on drift is the
byte-identical proof — never regenerate-and-accept a fixture without
reading the diff); for surfaces with NO committed fixture (CLI `--help`
and parse output, generated artefacts outside the fixture tree), run the
pre-bump command and save its output to scratch first, then diff the
post-bump run against that capture firsthand.

Read the lockfile diff line by line, with the expected lines filtered out and
what is left counted. A comparison of the set of versions before and after
misses a consumer that moves between two versions both already present.

Move packages by name. An update over the whole workspace with exclusions,
and an update to latest of named packages, both re-resolve transitive
dependencies beneath packages they were not asked to move; an in-range
update of named packages, and a major raised in the manifest followed by a
plain install, leave the other subtrees as they were (measured 2026-12-07).
So an update to latest of a few tools can move a production SDK that you are
holding. The check is the dependency closure of each held or excluded
package in the lockfile, compared before and after; the command's own
output does not show the move. When
a combined in-range update moves a transitive major or leaves two copies of
one package, split it: each package's diff is then the package and what is
keyed on it. For a build-tool bump the proof is the task input sets from
`pnpm exec turbo run <task> --dry=json` before and after, since a patch release can
change what every task hashes while the build stays green.

A change to what a production SDK collects or sends is classified under
[Production Change Sign-Off](../../../../docs/engineering/production-change-sign-off.md)
before its pull request is marked ready, however small the version step. A
privacy or redaction claim about such a change is tested on the emitted
payload with a real value in it; resolved options do not show what is sent.
Review of a bump also asks of the code around the diff: where does a trust
decision rest on the vendor's behaviour, and would a test catch a silent
change in it?

A new lint rule enabled by a plugin bump is adopted now, by fixing the sites,
**unless it contradicts a standing decision record**
— then resolve the conflict with the gate kept active, in this order:
(1) **compatible scoping** — confine the new rule's off to exactly the
surface the decision record's own enforcement governs (same files/ignores
globs as the enforcing block), so the rule stays live everywhere the
doctrine does not reach, with the decision record cited in the config
comment and the measured conflict stated; (2) where no scoping separates
them (the conflict is total across the rule's whole surface), **route a
doctrine-amendment decision to the owner** with the evidence — never
decide the amendment inside the lane, and never land a blanket off.
Never silence a rule merely to get green, and never author
`eslint-disable` lines in product code.

When a bump forces a config migration (renamed options), migrate to the new
vocabulary until the run is warning-free, then **prove the gate still
fires**: plant a violation the gate must catch, watch it go red, restore
byte-exact. If the probe reveals the gate was ALREADY dead before the bump,
the pass may not close on a quiet note — a dead gate behind a green
aggregate lets every fault of its kind through unseen. Either
fix the blindness in-lane when the cure is mechanical and introduces no new
decisions (wire it, re-probe red, keep it blocking), or escalate it as a
dedicated, owner-visible remediation item (a decision-register entry or
plan slice that OWNS restoring the signal, with the measured evidence, the
one-line cure, and the decision that gates it) plus the same record at the
gate's own config. Routing means that escalation shape — never just a
mention in the lane's notes.

## Failure handling

A bump that regresses its proof and cannot be fixed forward is abandoned,
never patched around to keep the version — and the recovery shape depends
on where the cycle died. An **in-flight cycle** (proof failed before its
commit landed) exists only as working-tree edits, so there is nothing for
`git revert` to target: restore the manifests to their pre-bump ranges by
explicit forward edits and re-run the install so the lockfile follows.
Never reach for history-editing or worktree-discarding git commands to do
this. An **already-committed bump** later found regressive is undone with
`git revert <commit>` — a new forward commit, roll-forward-compatible. A
cooldown-refused version is recorded, not forced. A finding that needs an
architecture or owner decision is routed with its evidence, not decided
inside the lane.

Judge two bumps that are one change in their combined target state, before you
diagnose either half. Read alone, a half can look like a deeper fault that needs an
exception: where two pull requests together make one CodeQL configuration
change, for example, the fault is gone once one pull request holds both.
Diagnose only what remains.
