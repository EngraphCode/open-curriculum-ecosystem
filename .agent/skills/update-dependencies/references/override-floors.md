# Update Dependencies: override floors

Part of [the `update-dependencies` skill](../SKILL-CANONICAL.md). Read this before you add, raise, cap or retire an override floor: when steps 1 and 2 of the mechanism-decision tree do not cure the package, and when the package already has a floor.

## Adding, raising and bounding a floor

These are steps 3 to 5 of the tree.

- **Transitive, no full parent route** → `pnpm-workspace.yaml`
  override floor. There is NO name-targeted transitive refresh:
  `pnpm update -r <pkg>` and `--depth Infinity` both exit 0 and no-op
  on transitive-only packages (pnpm 11.20, verified 2026-08-11), and
  `pnpm dedupe` consolidates duplicates — it cannot move a
  single-instance pin. The floor is the sanctioned tree-wide mover;
  record the demonstrated necessity in its comment.
- **A floor already exists for the package** → RAISE it in place,
  never add a twin entry — and per the invariant that heads the tree, the raise
  rides along even when an earlier step already cured resolution.
- **Bound every floor that could coerce** — an override REWRITES
  dependents' recorded ranges in the lockfile (peer ranges included),
  so an unbounded floor both adopts the next major unreviewed AND
  silences the peer conflict that should have blocked it. Bound below
  the next major when one exists; bound to the consumed line when
  consumers declare `^` ranges an open floor would drag across an
  incompatible major (worked near-miss, OCE 2026-08-11: an unbounded
  nanoid floor would have coerced postcss's `^3.x` onto ESM-only
  majors). Bound even when the next major does not yet exist
  (`<N+1`): a dated no-next-major note does not constrain the
  resolver — an open floor admits the next major the day it
  publishes, so the bound is what makes review-at-the-major
  structural rather than aspirational. And
  inspect EVERY consumed line first (`pnpm why -r`): when consumers
  sit on multiple major lines, one global floor drags earlier-major
  consumers up onto the floor's major — use parent-scoped overrides
  per line instead of a single tree-wide range, and QUALIFY the
  parent (`parent@1>child` — pnpm's documented dependent-scoped
  selector): an unqualified `parent>child` binds every consumed
  version of that parent, so it cannot isolate one line.

## The comment on each floor

The override
comment discipline is modelled by `pnpm-workspace.yaml`'s commented
floors (the shape set by OCE's MCP-549 wave) — reachability, bound rationale, and a lift condition on each;
the pre-lane floors converge to that shape through the routed
bounds-and-comments sweep, so read the commented floors as the
pattern, not every entry as already compliant.

It also names the manifests that the override rewrites. The override and
those manifests move in one change, with the lockfile made again. A manifest
raised under a standing override changes nothing, and nothing says so: the
old version stays installed with every check green. The other way round, an
override changed without a new lockfile, CI's frozen install refuses.

A security floor earns an override; pinning a tool's version does not.
Overrides and `peerDependencyRules` stand in `pnpm-workspace.yaml`, never in a
`package.json`.

## The binding proof

The proof needs the resolution read before the floor is added or raised, and again after it.

`pnpm why -r <pkg>` shows ≥ patched for
every cured package. This proves the SELECTED version, never that
the floor bound it — a dependency already resolving above the patch
passes with the floor inert. The BINDING proof is the before/after
resolution delta observed when the floor is added or raised (the
pre-cure read showed the vulnerable pick; the post-cure read shows
the floored one — record both) — valid only when the floor is the
SOLE change in that resolve. When a floor rides along another
curing step (the stale-floor invariant), the delta cannot isolate
it: classify that floor as PREVENTATIVE (it guards rebuild-time
resolution) rather than attesting it bound. On later sweeps the opener's
drift-check owns floor staleness; this assertion owns outcomes.

## Related

- `pnpm-workspace.yaml` — the override comment discipline, modelled in
  place.
- Future-work pointers (deliberately NOT built here): a
  floors-vs-advisories drift validator; scheduled sweep triggering.
