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
- **The rebuild from nothing**, for every change of a dependency, whatever
  its size: run [the rebuild](#the-rebuild-from-nothing) below and read its
  four results. Never reason about it.
- **The sign-off class is stated in the PR body**, per
  [Production Change Sign-Off](../../../../docs/engineering/production-change-sign-off.md):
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
- **A wave of several PRs**: base every pull request on the default branch,
  since the merge tool cannot merge a stack. That is a Director's ruling, later
  than the owner's sanction of stacks "where appropriate" (2026-08-11); follow it until the
  owner has settled the two. The pull requests merge one at a time. Where the
  next one then needs the default branch, merge it in, never rebase: its tip
  moves, so settle and count it again before it merges.

## The rebuild from nothing

Every update and override must survive having the lockfile fully deleted and
rebuilt. A floor or a hold that only the
lockfile holds vanishes in silence at the next rebuild, with every check green.
So a constraint stands in a declaration (a range in `package.json`, or
`overrides` in `pnpm-workspace.yaml`), never in the lockfile alone.

Resolve the declarations in an empty folder, never beside `node_modules`: there
pnpm writes the old lockfile back, and `--lockfile-only` does not prevent it.
Stage a new workspace's `package.json` first, since only tracked files are
copied. Put this in a script file and run it from the repository's root:

```bash
set -euo pipefail
scratch="$(mktemp -d)"
echo "scratch: $scratch"
git ls-files -z -- package.json '*/package.json' pnpm-workspace.yaml .npmrc \
  | xargs -0 tar -cf - | tar -xf - -C "$scratch"
pnpm --dir "$scratch" install --lockfile-only --ignore-scripts
```

Read each result, and not the exit code alone. Write the printed path where
`$scratch` stands:

1. **Floors**: in `$scratch/pnpm-lock.yaml`, each package with an advisory is at
   or above its fix.
2. **Holds**: each documented hold still holds there. Read the list first: `docs/engineering/build-system.md`,
   "Dependency updates", gives each with how it is enforced and when it may be lifted.
3. **Audit**: `pnpm --dir "$scratch" audit` shows only what was left on purpose.
4. **Frozen install**: `CI=true pnpm install --frozen-lockfile` passes in the
   checkout, on the lockfile that you commit. It shows a lockfile left stale by
   a changed override before CI does.

If a floor or a hold is lost, mend the declaration, never the lockfile by hand.
Newer versions within a range are no fault; an identical result is the
strongest pass. The cold lockfile is evidence and is never committed: the
lockfile that you commit is the one that the change itself made in the checkout.

## Related

- [`docs/engineering/build-system.md` §Dependency updates](../../../../docs/engineering/build-system.md)
  — the knowledge home: sweeps-not-Dependabot, the holds, lift
  conditions.
- [`references/whole-estate-pass.md`](../references/whole-estate-pass.md) —
  the pass over the whole estate.
