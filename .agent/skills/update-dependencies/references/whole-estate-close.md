# The whole-estate pass: audit, pins and close

Part of [the `update-dependencies` skill](../SKILL-CANONICAL.md), and of [the pass](whole-estate-pass.md), whose ground rules hold at every step. Read this once the direct bumps are done.

## 5. Reconcile the audit

Bump direct dependencies first (their transitive refresh clears findings for
free), then floor the remaining transitives in the workspace `overrides`
block. Every floor carries an annotation naming the advisory family, the
path it arrives through, and its **removal condition** (the direct
dependency's own range clearing the floor). Keep a forced transitive on its
consumer's supported major (`^3.x` rather than `>=3.x`) when the latest
major would jump past what consumers declare. Prove the consumers of every
forced transitive: by their suites in the hooks' run, and firsthand for a use
that no suite in that run covers. Finish at `pnpm audit` reporting
zero, but for any residual the owner has accepted as
[`uncured-and-reachability.md`](uncured-and-reachability.md)
says; `docs/engineering/build-system.md` §Dependency updates records those that
stand. A finding that has a cure is cured, by the rules above. One that has none, or whose cure
crosses a hold that stands, goes to the owner, and is not finished until the
owner accepts it.

## 6. GitHub Actions pins

For every SHA-pinned `uses:` in workflows and composite actions:

```bash
git ls-remote --tags https://github.com/<owner>/<action>
```

Read the tag→SHA mapping firsthand: annotated tags dereference via the
`^{}` rows (pin the **commit** SHA, not the tag object); stable
semver-tagged releases only, no pre-releases. Verify the existing pin's SHA
actually matches its comment's claimed tag before touching it, update pin
and comment together, and read a major bump's release notes before taking
it.

## 7. Close the lane

- Take the exhaustive census of [`release-age.md`](release-age.md):
  `pnpm -r outdated` reading empty does not mean current.
- Record the per-cycle SHAs and proofs on the pass's ticket.
- Route findings surfaced but out of scope (a stale include, an architecture
  question) to a ticket or a question for the owner, and a blind gate as
  step 4 says — never widen the lane.
- Push, and land via PR. The pre-push hook runs the full aggregate gate
  (`pnpm check`), so do not run it by hand first. When work is
  safe is in `.agent/rules/planning-and-delivery.md`.
