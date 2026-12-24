# Update Dependencies: the release-age floor

Part of [the `update-dependencies` skill](../SKILL-CANONICAL.md). Read this when the target was published more recently than `minimumReleaseAge` allows, when an install refuses a version for its age or offers to approve it, and before a currency sweep or a whole-estate pass ends.

## A version younger than the floor

This is step 7 of the mechanism-decision tree.

- **The target version is younger than the configured
  `minimumReleaseAge` floor** (read the value from
  pnpm-workspace.yaml) → two outcomes, both verified first-hand 2026-11-03 on
  pnpm 12.17.0 (first observed 2026-08-11 on pnpm 11.20). When the
  requested range admits an older mature
  version, the resolver SILENTLY excludes the young one and picks
  the newest version older than the floor — exit 0, no warning.
  When NOTHING mature satisfies the request (an exact pin to a
  too-young version), a non-interactive install refuses loudly with
  ERR_PNPM_NO_MATURE_MATCHING_VERSION, naming each too-young
  package. An interactive install offers to approve the pick
  instead and records the approval in `minimumReleaseAgeExclude`:
  decline it, because an exclusion is its own reviewed decision,
  never a side effect of a sweep. A frozen-lockfile install now
  checks every locked version against the floor too, failing with
  ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION. Consequence of the silent
  branch: age-floored targets
  are INVISIBLE to
  `pnpm outdated` — its "latest" is computed under the floor too, so
  the row reads current (observed again 2026-11-03). An outdated-zero
  therefore does not mean fully-current: name age-floored rows from
  publish-date reads (`pnpm view <pkg> time`), never from outdated's
  silence. The age-floored SET is discoverable only exhaustively:
  outdated suppresses the very names you would probe, so at
  sweep-exit census every EXTERNAL direct dependency (skip
  `workspace:*` internals — `pnpm view` on a private name queries
  the public registry and fails or matches an unrelated package) —
  `pnpm view <pkg> version` (registry latest, floor-blind) against
  the resolved/wanted version — and classify each gap by publish
  date:
  younger than the floor's window = age-floored (arrives next
  sweep); older = a held or missed row that needs a named cause.
  Wait the floor out, or make a deliberate
  `minimumReleaseAgeExclude` entry as its own reviewed decision —
  never a workaround.
