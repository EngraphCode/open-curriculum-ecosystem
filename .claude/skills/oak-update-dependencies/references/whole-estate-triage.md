# The whole-estate pass: survey, holds and triage

Part of [the `update-dependencies` skill](../SKILL.md), and of [the pass](whole-estate-pass.md), whose ground rules hold at every step. Read this before the survey.

## 1. Survey

```bash
pnpm install --frozen-lockfile   # fresh container: also activates hooks
pnpm -r outdated                 # honours minimumReleaseAge
pnpm audit                       # security findings incl. transitives
```

Also enumerate the workspace `overrides` block (existing security floors and
their removal conditions) and the CI workflow's `uses:` pins. Verify the
survey actually covered the workspace ROOT: confirm a root-only dependency
appears in the outdated table (pnpm major/config differences can exclude the
root from recursive commands — where it is missing, add
`--include-workspace-root` or run a second survey from the root manifest).

## 2. Holds — resolve before triage

- **Node and @types/node**: read the Node majors the estate admits from the
  root `package.json` `engines.node` field — never hardcode them. Where the
  field admits more than one, the major meant below is the lowest:

  ```bash
  node -p "require('./package.json').engines.node"
  ```

  `@types/node` stays on that major even when newer majors exist: the
  type surface must describe every admitted runtime, never one ahead of the
  lowest
  (castr: ADR-049). In-range refreshes within the major are fine. Raising
  the Node major is a deliberate, decision-record-amending act that bumps
  `engines`, `@types/node`, any `.nvmrc`, and CI together — out of scope
  for a currency pass.

- **The exact Node version CI runs**: where the repository pins one (here
  `.github/ci-node-version`), raise it in the pass to the newest release of
  the same major. That release changes every task's hash, so the next run of
  each task is a full one.

- **Embedded-compiler alignment**: for any dependency that vendors its own
  compiler or parser (ts-morph vendors TypeScript inside
  `@ts-morph/common`), check what the latest release vendors before bumping
  the workspace counterpart. A workspace TypeScript major ahead of the
  vendored emission engine reintroduces dual-compiler skew on the emission
  path — hold the workspace tool at the vendored engine's major and record
  the hold with its reopen condition (a vendor release that aligns). A hold
  is only real if every surface that could admit the newer major is capped
  with it: audit the workspace `overrides` block (an open-ended floor there
  replaces the manifests' capped ranges and admits the held major on the
  next lockfile re-resolution) and cap it to the held major in the same
  step, raising the cap only with the deliberate major bump.

- **A hold is a declaration, never a lockfile entry**: a package kept back
  while its declared range admits the release being avoided is held by the
  lockfile alone, and the next re-resolution takes that release. Declare the
  hold where the range is stated (an exact version in every manifest that
  names the package, or a capped override) and record it with its reopen
  condition. Run the rebuild-survivability check of the verification tail
  when the first hold of a pass is made, not only before the pull request
  opens: the cold resolve is what shows a hold that binds nothing (three
  tool holds were described as held in a pushed commit while their ranges
  admitted the failing releases, 2026-12-07).

## 3. Triage into tiers

| Tier                        | Examples                                              | Proof                                                                 |
| --------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------- |
| Type-neutral dev tooling    | eslint core, vitest                                   | one in-range sweep commit; lint, knip, type-check and tests green in the hooks' own runs |
| Typed / preset lint plugins | boundaries                                            | own micro-cycle; the empirical lint diff is the proof                 |
| Emission / output formatter | prettier (runtime formatter), codegen engines         | baseline-capture, then committed-fixture oracle byte-identical        |
| Data-pipeline vendors       | parser/bundler trios feeding the IR or data model     | pipeline + fixture + drift-test surfaces green; coupled deps together |
| Product runtime             | SDK/server deps, CLI parsing, TUI stacks              | that surface's own test suite, not another workspace's oracle         |
| Held pins                   | Node-major-coupled types, vendored-compiler alignment, and every hold and exact version in `build-system.md` §Dependency updates, whatever its kind | documented hold with its reopen condition, or its raising proof (turbo: the task input sets, step 4) |

Where a proof here is a suite that the hooks run, the hooks' run is the proof, at the
commit or at the push that carries it, and the commit body names it as theirs; it is
never run by hand beside them
([the quality gates](../../../../.agent/skills/start-right/references/quality-gates.md)).

The tier sets the **proof**. A second classification, made in the same step,
sets the **sign-off**: the four classes of
[Production Change Sign-Off](../../../../docs/engineering/production-change-sign-off.md), by
what the bump does to the user-facing apps. The two are independent. A
type-neutral lint tool is class A and merges by the ordinary path. A
product-runtime patch is class B and names its proof in the pull request. A
dependency on an authentication, privacy or request-path boundary is class C
whatever its size: a specialist reviews it first, and then it waits for the
owner's go-ahead on its own pull request.
A major on a production path is class D: raise it on the pass's one ticket
with the evidence and do not start it. Split a sweep so that no class A bump
waits behind a class C one.

The triage ends with the end of the pass stated and agreed with the owner
(see Ground rules), before the first cycle starts.
