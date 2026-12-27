# Start right: the quality gates

Part of [the `start-right` skill](../SKILL.md). Read this before the first commit or push, and when a gate refuses.

## Quality Gates

The hooks are the gates, by the owner's decision (2026-10-04): light commit, full push.

- **The pre-commit hook runs the light gate:** the secret scan of what is
  staged, the staged formatting and markdown checks, then the lint of the
  workspaces changed since `HEAD`, with their dependents.
- **The pre-push hook runs the full aggregate,** `pnpm check`, the host's product
  legs inside it, under a host gate slot. A push of Markdown alone may skip it,
  only by
  [its own route](../../../../.agent/skills/change-custody/pr-lifecycle/references/phase-1-before-opening.md#a-markdown-only-push),
  which runs the secret scan and the review cost gate itself.
- **CI composes the same legs,** except that on a pull request that changes only
  Markdown it runs only the Markdown gates (ADR-121): a green one proves no
  type-check, no workspace lint, no product build and no product test.

So commit and push, and let the hooks do the checking. Never run these gates
before, beside or after a commit or push. In the owner's words (2026-09-14): "the commit
triggers the gates, there is no point and a fair amount of cost running the
gates separately as well, never, ever do that". Running one test file while a
change is red is development, not a gate run; the ban is on running the suites
the hooks run.

The `check` script of the root `package.json` holds the legs, and the
[commit-and-push skill](../../../../.agent/skills/change-custody/commit-and-push/SKILL-CANONICAL.md)
says how a refusal is mended. The host's list below names the commands outside
`check`, for reading a failure and for curing one: a command marked "cure"
mutates the tree and is run only when a hook has refused and named it, never as
a gate. In a shared checkout, run a cure only while no live peer's file it covers
is uncommitted; otherwise fix the settled files by name, with the commands in
[when a check refuses](../../../../.agent/skills/change-custody/commit-and-push/references/when-a-check-refuses.md#commands-that-mend).

Shell lint runs inside `check` with the pinned shellcheck from the checkout's
`.tools/bin` (`checkouts.md` §8 says how it gets there); without it the gate
falls back to the `PATH` copy, which passes only while that one is the pinned
version. A cloud profile follows `cloud-environment-routing.md`. Some gates
trigger earlier ones and caching prevents duplicate work: see
@docs/engineering/build-system.md.

```bash
# OCE: the push hook runs the secret scan and the review-cost gate, then
# `pnpm check`; the commit hook runs the light gate. Never run them separately.
pnpm fix                      # cure: format, markdownlint and lint:fix together
pnpm lint:fix                 # cure: when the lint gate refuses
pnpm format:root              # cure: when the format gate refuses
pnpm markdownlint:root        # cure: when the markdown gate refuses
pnpm sdk-codegen              # inside check; regenerates the SDK from the committed schema cache (when the advisory schema-drift report shows drift: pnpm sdk-codegen:refresh)
# The pull request's checks also run CodeQL, Sonar and, unless it changes only Markdown, the Windows job; the browser suites are inside check.

# Practice health — three-zone model, ADR-144
pnpm practice:fitness:informational  # report with four labels: healthy, soft, hard, critical (always exit 0)
# Consolidation-closure signal (run via the graduate skill):
#   pnpm practice:fitness:strict-hard
# Vocabulary consistency:
#   pnpm practice:vocabulary
```
