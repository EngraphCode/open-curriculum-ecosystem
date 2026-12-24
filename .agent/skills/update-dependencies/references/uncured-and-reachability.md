# Update Dependencies: a finding with no cure, and reachability

Part of [the `update-dependencies` skill](../SKILL-CANONICAL.md). Read this when no published version cures the finding, before a finding is left as a residual, and before you write that a package is or is not reachable.

## A finding that is not cured

The first is step 8 of the mechanism-decision tree.

- **The advisory's patched version does not exist for the resolved
  line** → verify before promising a cure: `pnpm audit`'s
  `patched_versions` can be a SYNTHETIC above-range rendering (the
  GitHub advisory's `first_patched_version` is NULL; worked instance, OCE:
  ">=3.0.98" printed for a line ending at 3.0.31). Do not force. Try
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
  reachability (worked instance, OCE 2026-08-11: express-rate-limit lives
  only in SDK OAuth handlers the app bypasses). A reachability verdict
  is dated evidence about one resolution and one estate shape, never a
  property of the package: re-verify the resolved version and the
  estate before reusing one (worked instance, OCE: a 2026-07-24
  "next unreachable / defer sharp" verdict pair was invalidated within
  three weeks — a demo became a deployed Next surface, and sharp
  resolved past the advisory floor on the ordinary patch sweep).
