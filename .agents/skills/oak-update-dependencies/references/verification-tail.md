# Update Dependencies: the verification tail, before a pull request opens

Part of [the `update-dependencies` skill](../SKILL.md). Read this before the pull request opens, once the cure resolves in the working tree.

## The verification tail (per PR, before it opens)

- **Cure outcomes hold**: `pnpm why -r <pkg>` shows ≥ patched for
  every cured package. This proves the SELECTED version, never that
  the floor bound it: a change that adds or raises a floor also records the
  binding proof of [`override-floors.md`](override-floors.md) or, where the
  floor rides along another curing step, classifies it as PREVENTATIVE.
  Prove the consumers of every forced transitive: by their suites in the
  hooks' run, and firsthand for a use that no suite in that run covers.
- **Audit recomputed**: `pnpm audit` both scopes; name any deliberate
  residue in the PR body.
- **Lockfile diff read**: distinguish renormalisation noise from real
  resolution changes (a first dep-touching PR after a pnpm minor can
  carry a large no-new-versions rewrite — check for new
  `resolution: {integrity` lines; one body sentence explains the noise).
  A comparison of the set of versions before and after misses a consumer that
  moves between two versions both already present.
- **Rebuild survivability**
  ([`lockfile-rebuild-survivability`](../../../../.agent/rules/lockfile-rebuild-survivability.md)
  rule — run ALL FOUR of its assertions, by result): run the rule's own
  block, which resolves the declarations cold in an empty directory. A
  rebuild beside the checkout's `node_modules` proves nothing: pnpm seeds
  it from the last install and writes the old lockfile back. Then assert
  (1) every floor re-resolves at or above its value, (2) every documented
  hold still binds, (3) the audit outcome is unchanged, (4) in the
  checkout, `CI=true pnpm install --frozen-lockfile` succeeds — the check
  that shows a lockfile left stale by a changed override before CI does.
  An override and the manifests it binds move in the same change (the
  rule's override-alignment corollary). The regenerated
  lockfile is EVIDENCE, never committed.
- **The sign-off class is stated in the PR body**, per
  [`production-change-sign-off`](../../../../.agent/rules/production-change-sign-off.md):
  A (no production effect), B (production code path, proof named), C (trust,
  privacy or request-path boundary: specialist review and the owner's explicit
  go-ahead on that PR, the merge tool not started before it) or D (a major or
  rewrite on a production path: a ticket, not a PR; on the Engraph fork, a plan
  node, as [`ticket-management`](../../../../.agent/skills/planning/ticket-management/SKILL-CANONICAL.md#no-tickets-on-the-engraph-fork)
  says). A security cure does not
  lower the class: a patch to a dependency on the request path is still
  class C, and the cure waits for the go-ahead. A privacy or redaction claim
  about a change to what a production SDK collects or sends is tested on the
  emitted payload with a real value in it; resolved options do not show what
  is sent.
- **PR opens as draft with the labels this checkout's merge-bot
  configuration states** (`pullRequestLabels`; where a bot is configured,
  `merge-bot pull-request open` adds them at creation) and **gates green**; reachability reasoning for
  production-chain advisories recorded in the PR body (cure regardless
  — reachability prices urgency, never skips the cure). Before you state it, read
  [`uncured-and-reachability.md`](uncured-and-reachability.md). When a bump
  forces a config migration (renamed options), migrate to the new vocabulary
  until the run is warning-free, then **prove the gate still fires**: plant a
  violation the gate must catch, watch it go red, restore byte-exact.
- **A wave of several PRs**: the owner sanctioned stacks on 2026-08-11
  ("where appropriate"). A later Director's ruling,
  [`worktree-hygiene`](../../../../.agent/rules/worktree-hygiene.md) §1, bases every
  pull request on the default branch, since the merge tool cannot merge a
  stack, and it is followed until he has settled the two. They merge one at
  a time. Where the next one then needs the default
  branch, merge it in, never rebase
  ([`never-use-git-to-remove-work`](../../../../.agent/rules/never-use-git-to-remove-work.md)):
  its tip moves, so settle and count it again before it merges.

## Related

- [`docs/engineering/build-system.md` §Dependency updates](../../../../docs/engineering/build-system.md)
  — the knowledge home: sweeps-not-Dependabot, the holds, lift
  conditions.
- [`lockfile-rebuild-survivability`](../../../../.agent/rules/lockfile-rebuild-survivability.md)
  — the rebuild invariant the verification tail proves.
- [`never-disable-checks`](../../../../.agent/rules/never-disable-checks.md) — why a
  failing gate is never the thing to loosen.
- [`references/whole-estate-pass.md`](../references/whole-estate-pass.md) —
  the pass over the whole estate.
