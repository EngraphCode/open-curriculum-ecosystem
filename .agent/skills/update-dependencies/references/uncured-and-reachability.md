# Update Dependencies: a finding with no cure, and reachability

Part of [the `update-dependencies` skill](../SKILL-CANONICAL.md). Read this when no published version cures the finding, before a finding is left as a residual, and before you write that a package is or is not reachable.

## A finding that is not cured

The first is step 8 of the mechanism-decision tree.

- **The advisory's patched version does not exist for the resolved
  line** → verify before promising a cure: `pnpm audit`'s
  `patched_versions` can be a SYNTHETIC above-range rendering (the
  GitHub advisory's `first_patched_version` is NULL): it can print
  ">=3.0.98" for a line that ends at 3.0.31. Do not force. Try
  the parent-bump route, else surface the residue honestly with the
  evidence and route the acceptance decision to the owner.
- **A residual is explicitly owner-accepted, with its lift condition** (step 0).
  For HIGH/CRITICAL findings in production-reachable dependencies,
  OCE's ADR-174 sets the acceptance bar above that: a TIME-BOUNDED owner
  disposition with named compensating controls — an event-based lift
  condition alone is below policy, and the finding stays a release
  blocker until that disposition exists.

## Reachability

- **State reachability at the right rung**: a package in a production dependency chain is a
  "production dependency"; PRODUCTION-REACHABLE additionally requires
  the RUNTIME call path (which import runs, on which route) — a
  dependency edge into code the app never executes is not runtime
  reachability (a rate limiter that lives only in SDK OAuth handlers
  the app bypasses, for example).
- **Date each reachability verdict, and check it again before you reuse
  it.** It is evidence about one resolution and one estate shape, never a
  property of the package, and it can go out of date within weeks: a demo
  becomes a deployed surface, or an ordinary patch sweep takes the package
  past the advisory's floor. Re-verify the resolved version and the estate.
