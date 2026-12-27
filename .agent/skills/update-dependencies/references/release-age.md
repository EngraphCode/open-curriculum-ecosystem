# Update Dependencies: the release-age floor

Part of [the `update-dependencies` skill](../SKILL-CANONICAL.md). Read this when the target was published more recently than `minimumReleaseAge` allows, when an install refuses a version for its age or offers to approve it, and before a currency sweep or a whole-estate pass ends.

## A version younger than the floor

This is step 7 of the mechanism-decision tree.

When the target is younger than the configured `minimumReleaseAge` floor (read
the value from `pnpm-workspace.yaml`), wait the floor out, or make a deliberate
`minimumReleaseAgeExclude` entry as its own reviewed decision — never a
workaround.

What pnpm does with a young version depends on the request (verified first-hand
2026-11-03 on pnpm 12.17.0):

- **The requested range admits an older mature version**: the resolver SILENTLY
  excludes the young one and picks the newest version older than the floor —
  exit 0, no warning.
- **NOTHING mature satisfies the request** (an exact pin to a too-young version):
  a non-interactive install refuses loudly with
  `ERR_PNPM_NO_MATURE_MATCHING_VERSION`, naming each too-young package. An
  interactive install offers to approve the pick instead, and records the
  approval in `minimumReleaseAgeExclude`. Decline it: an exclusion is its own
  reviewed decision, never a side effect of a sweep.
- **A frozen-lockfile install** checks every locked version against the floor too,
  and fails with `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`.

## The census at the end of a sweep

Age-floored targets are INVISIBLE to `pnpm outdated`: its "latest" is computed
under the floor too, so the row reads current (seen 2026-11-03). An empty `outdated` therefore does
not mean fully current. Name age-floored rows from publish-date reads
(`pnpm view <pkg> time`), never from outdated's silence.

Since `outdated` suppresses the very names you would probe, only an exhaustive
census finds them all. Before the sweep ends:

1. Take every EXTERNAL direct dependency. Skip `workspace:*` internals:
   `pnpm view` on a private name queries the public registry, and fails or
   matches an unrelated package.
2. Compare `pnpm view <pkg> version` (the registry's latest, blind to the floor)
   with the resolved/wanted version.
3. Classify each gap by publish date. Younger than the floor's window is
   age-floored, and arrives next sweep. Older is a held or missed row that needs
   a named cause.
