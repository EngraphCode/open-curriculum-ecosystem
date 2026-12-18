---
id: reliable-atoms-workspace-shape
node_type: delivery
name: "Capability Foundations workspace shape — the declared class, its directory-cardinality validator and its stricter tiers"
overview: >-
  Give the workspaces that hold Capability Foundations a declared class, a blocking
  repository validator over their shape, two dependency-cruiser rules over their
  imports, and lint, compiler and assurance tiers stricter than the rest of the
  estate, with the values in one place and an edge-case ledger fed only from
  inside the class.
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: reliable-atoms-programme
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-12-18
---

# Capability Foundations workspace shape

## Goal

A workspace that holds Capability Foundations says so on its manifest, sits under
`packages/foundations` in a layer of `packages/foundations/layers.json`, and is held by a
repository validator over its shape, by two dependency-cruiser rules over its imports, and by
lint, compiler, coverage and mutation tiers stricter than the estate's strict tier — all
recomputed, none recorded. The owner's direction of 2026-09-14 is quoted in the programme node's
amendment; this node carries the values and the instruments, per ADR-166's rule that thresholds
live in executable configuration or a calibrated child plan.

The governing records are
[ADR-166](../../../docs/architecture/architectural-decisions/166-architectural-budget-system-across-scales.md)
(§2026-09-14 amendment: the directory scale's instrument and class-scoped
budgets),
[ADR-230](../../../docs/architecture/architectural-decisions/230-own-built-algorithm-and-data-structure-foundations.md)
§Repository interpretation,
[ADR-041](../../../docs/architecture/architectural-decisions/041-workspace-structure-option-a.md)
(its amendment places the class under `packages/foundations` and states what the lint refuses
and what review holds), and the programme node's bar element 10. The exploration that produced
the framing is `.agent/research/reliable-atoms-workspace-shape-exploration-2026-09-14.md`.

The rules themselves, each with how its refusal is mended, are stated once, in
[the foundations' README](../../../packages/foundations/README.md); a refusal's message links to
its section. How an element is built and judged is
[the method](../../../docs/architecture/foundations/building-an-element.md).

What runs: the class declaration, Axis 1's validator, the two dependency-cruiser rules, Axis 2's
lint tier, the compiler options of Axis 3 that the base and the first package carry, and Axis
4's thresholds, in the first class workspace, `packages/foundations/parts`, with its first
element, `tree-arithmetic`. What is not built: the compiler profile of Axis 3. Physical budgets
do not establish Primitive independence or semantic completion; the common architecture owns
those requirements. Preserve the existing plan identity and sketch status.

[ADR-233](../../../docs/architecture/architectural-decisions/233-retained-framework-and-configurable-instances.md)
and the [CF reconstruction account](../../../docs/architecture/foundations/oce-cf-reconstruction.md)
own the programme connection. This node supplies class-specific structural
enforcement, not the whole qualification mechanism. Its applicable outputs block
qualification of affected governed units; contract/proof design may proceed in
parallel. Neither this entire node nor the whole CF programme is a universal
app-extraction gate. No team measurements or studies are commissioned.

## User groups and value

Agents and engineers reading or authoring an atom hold its whole home in one
read: every directory small, every function short, every export explicitly
typed, every misuse the type system can close closed. Maintainers get a
class whose shape is a checked invariant, not a convention. The programme's
conformance instrument gets a container contract it can rely on. Value is
the programme's offered value under the innovation clause (owner ruling
2026-08-31).

## Mechanism

### The class declaration and the layers

A workspace joins the class by one manifest field, read by every class instrument (a closed
shape — a reviewed diff to change):

```json
{ "workspaceClass": "capability-foundations" }
```

Membership is declared, never inferred from a path or a name (validation-strategy §Validation
jurisdiction). ADR-041's amendment places the class's workspaces under `packages/foundations`,
and the validator holds that placement and the declaration to each other: a workspace there that
does not declare the class is refused, and so is the declaration anywhere else. The field
carries no estate prefix: the toolkit is generic and the class is a toolkit fact.

`packages/foundations/layers.json` names the layers from the bottom up, and is the one place
their order is stated: `parts`, `steps`, `structures`, `top`. Each layer is one package, in the
folder of its name, named `@oaknational/foundations-<layer>`; the top layer's package is
`@oaknational/foundations`, the one package the rest of the repository may list. Two packages
are no layer: `test-support`, which only tests import, and `proofs`. A layer lists only the
package of the layer directly below it. The validator, the lint and the dependency-cruiser
configuration each read the list by the same rules, and each refuses `test-support` and
`proofs` as names in it.

No workspace outside the class is evidence about the class. An existing
`packages/core/*` member that does not fit the starting parameters is, by
that fact, not a Capability Foundations workspace: its register row names what it
lacks, and it enters the class at the tranche that reshapes it to fit. It is
never measured to loosen a value.

### Axis 1 — shape (a repository validator, blocking)

`agent-tools/src/validators/foundations-workspace-shape/validate-foundations-workspace-shape.ts`,
run as `pnpm --filter @oaknational/agent-tools validate-foundations-workspace-shape`, the last
leg of the root `repo-validators:check`, which `pnpm check` and CI run; it is an entry in
`knip.config.ts`. It reads what git tracks, and nothing a build makes. Its rules are
`foundations-layers-import-one-below`, `foundations-entered-by-the-top-layer`,
`foundations-nothing-leaves`, `foundations-packages-are-the-list`,
`foundations-folder-at-its-limit`, `foundations-interface-file`,
`foundations-where-an-element-sits`, `foundations-one-configuration` and
`foundations-read-whole`; each refusal names its rule and links to the README section that
says how it is mended.

For `packages/foundations` itself and every folder under it (a package's root included),
counting **tracked files only**:

| Measure                                                                        | Value                                                                        | Source                            |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | --------------------------------- |
| TypeScript files per directory (`.ts`, `.tsx`, `.mts`, `.cts`; `.d.ts` counts) | ≤ 5                                                                          | owner, 2026-09-14                 |
| Files of any kind per directory                                                | ≤ 7                                                                          | owner, 2026-09-14                 |
| Folders per directory                                                          | ≤ 7; `packages/foundations` holds seven packages at most, the top layer seven capabilities at most | same kind of constraint |
| Depth below a package's root                                                   | a division or a capability, an element, its parts; a part holds no folder, and no division holds a division | same kind of constraint |

The validator also holds that every element and part has one `index.ts` and a test file; that
a package is entered only by `exports`, which names its elements; that a package's root holds
its seven named files alone; that each package's lint configuration, scripts, `vitest`,
`stryker` and `tsconfig` files are the text of `parts`' own, to the byte; and that every
manifest lists only what "Nothing leaves" allows.

The validator carries no allowlist, no ignore globs and no per-directory
exemption. Its only scoping is the class, with the placement ADR-041 binds for it, and the git
index. A breach is cured by reshaping the workspace. Where the cure would be an artificial split
(ADR-166 §Anti-gaming), a row of the ledger below records it and proposes a value to the
owner; no row exempts a directory, and nothing is cured by a configuration escape.

The oak-eslint package holds no rule for directory counts: the directory scale's instrument is
this validator.

### Axis 1b — imports by path (dependency-cruiser, blocking)

The validator reads manifests and no import, so two rules of the root `.dependency-cruiser.mjs`
hold what an import by path would do. `pnpm depcruise` runs them, in `pnpm check` and in CI.

- `foundations-entered-by-the-top-layer` refuses an import from outside the foundations of
  anything in them but the top layer's build, and an import by a path into them.
- `foundations-layers-import-by-name` refuses an import by a path from one package of the
  foundations into another; a package reaches another by its name.

### Axis 2 — the class's lint tier

The config `createFoundationsWorkspaceConfig` in the oak-eslint package, composed over `strict`
so the class can only be stricter. Each class workspace's `eslint.config.ts` is one text that
calls it, and the validator refuses any other. It reads `layers.json` beside the workspace to
know whether it lints a layer, `test-support` or `proofs`, and fails its load, naming the list,
where the folder is none of them or the list cannot be read. It binds every TypeScript file in
the workspace, test files and tool configuration included: the estate's shared test relaxations
do not apply inside the class. `@typescript-eslint/no-magic-numbers` binds every file but tests:
a test's cases are numbers written where they are used. Inline configuration is off, and
`ts-expect-error`, `ts-ignore` and `ts-nocheck` are refused with a description or without.

Existing budgets, stricter for the class (estate strict tier → class):

| Rule                                    | Estate | Class |
| --------------------------------------- | ------ | ----- |
| `complexity`                            | 8      | 4     |
| `max-depth`                             | 3      | 2     |
| `max-statements`                        | 20     | 10    |
| `max-lines-per-function`                | 50     | 25    |
| `max-lines`                             | 250    | 100   |
| `sonarjs/cognitive-complexity`          | 15     | 6     |
| `sonarjs/no-nested-functions` threshold | 4      | 2     |

The class's other constraints (all at `error`):

- Size and nesting: `@typescript-eslint/max-params` 3; `max-nested-callbacks`
  2; `no-nested-ternary`;
  `sonarjs/expression-complexity` 3; `sonarjs/nested-control-flow` 2;
  `sonarjs/no-nested-conditional`; `sonarjs/no-nested-template-literals`;
  `sonarjs/max-union-size` at the rule's default; `sonarjs/regex-complexity`
  at the rule's default.
- Explicit types and contracts: `@typescript-eslint/explicit-function-return-type`
  (every function, not only module boundaries);
  `@typescript-eslint/explicit-member-accessibility` `no-public`;
  `@typescript-eslint/method-signature-style` `property`.
- What the types say, four rules that read types: `@typescript-eslint/switch-exhaustiveness-check`;
  `@typescript-eslint/strict-boolean-expressions`;
  `@typescript-eslint/no-unnecessary-condition`;
  `@typescript-eslint/prefer-readonly`.
- Clarity of names and values: `@typescript-eslint/naming-convention`
  (camelCase values, PascalCase types, UPPER_CASE module constants; PascalCase also for a
  parameter); `unicorn/filename-case` kebab-case;
  `id-length` minimum 2; `@typescript-eslint/no-magic-numbers` (ignoring
  −1, 0, 1 and 2, enums, readonly class properties and type indexes);
  `@typescript-eslint/no-shadow`; `no-param-reassign`.
- Duplication and flow: `sonarjs/no-identical-functions`;
  `sonarjs/no-duplicate-string`; `sonarjs/prefer-immediate-return`;
  `sonarjs/elseif-without-else`; `no-else-return`; `no-lonely-if`;
  `unicorn/no-negated-condition`; `no-unneeded-ternary`;
  `no-implicit-coercion`; `prefer-template`; `default-case-last`;
  `func-style` declaration; `unicorn/consistent-function-scoping`;
  `unicorn/explicit-length-check`; `unicorn/no-array-callback-reference`;
  `unicorn/no-unreadable-array-destructuring`; `unicorn/no-unreadable-iife`;
  `unicorn/switch-case-braces`; `unicorn/no-static-only-class`.

What a file imports and reads, each refusal named by its README section:

- `foundations-import-forms`: by a path, a file of its own folder or the interface of a folder
  directly inside it, and no other path; a test imports `./index.js` alone by a path.
  Everything else is imported by a package's name: an element of the layer directly below by
  its package's name and subpath, and in a test or a tool's configuration a tool the manifest
  lists. Which names are lawful is held by `import-x/no-extraneous-dependencies` and, for the
  layers, by the validator.
- `foundations-own-package`: no import of a file's own package by its name, in source and in
  tests, outside `proofs`.
- `import-x/no-extraneous-dependencies`: only what the manifest lists, and in a source file of a
  layer only what it lists as a dependency.
- `foundations-answer-from-the-arguments`, in a source file of a layer or of `test-support`: no
  name of the language whose answer is not made from the arguments alone: not `Date`, `Intl`,
  `WeakRef`, `FinalizationRegistry`, `Atomics`, `SharedArrayBuffer`, `Math.random` or the
  locale's members. The mend is to take the value as a parameter.
- `foundations-nothing-from-the-host`, in a source file of a layer or of `test-support`: no Node
  built-in; no name Node gives beyond the language's own, derived from the `globals` package;
  no `import.meta` and no `globalThis`. In a test of a layer or of `test-support`, no Node
  built-in. The mend is to take a value as a parameter; what only a runtime can do, such as
  reading a file, is passed in by the calling application to the top-level capability that
  needs it; what the language itself can do is built as an element.
- `foundations-no-declare`: no value declared by `declare`, in every file of every package.
- `foundations-no-async` and the typed `@typescript-eslint/promise-function-async`: nothing that
  waits or settles later, in every file of a layer and of `test-support`.
- `foundations-no-accessor`: no getter, setter, `defineProperty` or `Proxy`, in every file of a
  layer.
- `no-eval`, `no-new-func` and the typed `@typescript-eslint/no-implied-eval`: no `eval`, no
  `new Function` and no string handed to a timer, in every file.
- `foundations-interface-names`: an `index.ts` offers ten names at most.
- `foundations-no-gate-exemption`: no comment that excuses a line from mutation or coverage, in
  every file of every package.

Review holds what no tool can name; ADR-041's amendment and the README's "When the gate refuses
an import" list it.

### Axis 3 — the compiler profile

Every class workspace's `tsconfig.json` is the text of `parts`' own, which the validator holds.
It extends the root `tsconfig.base.json` (`strict`, `noUnusedLocals`, `noUnusedParameters`,
`noImplicitReturns`, `noImplicitOverride`, `noFallthroughCasesInSwitch`,
`verbatimModuleSyntax`) and adds `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.

The [adoption profile](../../../docs/architecture/foundations/capability-foundations-adoption.md#typescript-and-node-profile)
owns the production source, native Node 24 execution and packed-consumption
contract. A `tsconfig.capability-foundations.json` binds it to the exact pinned
compiler and source set; inheritance must not add ambient APIs, aliases, framework
settings or declaration-checking omissions. It adds `isolatedDeclarations` (an explicit type on
every export — the clarity constraint that also makes the committed API report of bar element
4 a pure projection); `noPropertyAccessFromIndexSignature` is not added, the owner's ruling
excludes it (the routed note below). Keep tests/tooling configuration separate; source
checking, native execution and distribution emission require distinct evidence.

Routed here on 2026-10-02: `noPropertyAccessFromIndexSignature` is excluded from
this profile by the owner's ruling on the estate's target compiler set ("more
pain than it is worth"; it fights ESLint's dot-notation rule). That ruling also
has every tsconfig resolve the set from one base, with no workspace config
restating or relaxing a flag (owner direction relayed on 2026-09-16, open item
7 of the estate-coordination thread record). The seat that executes this axis
reconciles the two before writing the profile: the profile takes the shared
flags from the one base with the excluded flag kept out, or the owner rules the
profile an exception.

### Axis 4 — assurance thresholds that break

- Coverage: each class workspace's `vitest.config.ts` sets `coverage.thresholds` at 100 for
  lines, branches, functions and statements, and counts every source file, each `index.ts`
  among them, whether or not a test loads it — an atom's entry module is its public surface
  (R04). `pnpm test` in the package fails under 100.
- Mutation: each class workspace's `stryker.config.json` mutates every source file, uses the
  compiler as a checker, and sets `thresholds.break` to 100, so a surviving mutant fails the
  run. `pnpm mutate:foundations` runs it for every class workspace, in `pnpm check` and in CI.
  The lint refuses a comment that would excuse a line from mutation or coverage. Outside the
  class the estate's mutation runs report and do not gate.
- Public surface: bar element 8's grab-bag fence takes an initial value for
  the class of at most 10 exported names per interface file, held by the lint rule
  `foundations-interface-names`.
- Speed: a report, by one protocol, and never a gate. `foundations-proof timing`, in
  `agent-tools/src/foundations-proof/`, times the built file of `tree-arithmetic`, whose
  programs alone it holds, beside the expression a caller would write by hand, on a machine the run
  names and with that machine's systematic uncertainty, which it is given and never defaults.
  Each ratio comes to one of three verdicts against that limit; each batch carries a control
  planted at twice the limit, and a batch that does not see it, or whose two copies of one side
  differ by more than the limit, judges nothing. No gate, hook or
  CI job runs a timing. The rule is the README's "How speed is judged".

### Reader of the ledger below

The edge-case ledger's reader is the implementer of each slice at pickup,
and the owner at a card whenever a row proposes a value change (the owner
anticipated "tweaks as we discover edge cases"; a tweak to an owner-stated
value is the owner's). A row is admitted only from a workspace declaring the
class.

## Acceptance criteria (each with a proof — required)

1. A workspace declaring the class with one directory over any cap, or
   deeper than the depth the shape allows, fails `repo-validators:check` non-zero naming
   the directory and the rule; a workspace under `packages/foundations` without the
   declaration fails, and one elsewhere is untouched. Proof: `repo-safe` — the validator's unit
   and integration tests, and the smoke `validate-foundations-workspace-shape-cli`, which runs
   the command.
2. The validator is reachable from CI. Proof: `repo-safe` — the leg is in the root
   `repo-validators:check`, which CI runs as one step.
3. An import by a path into the foundations, or across their packages, is refused. Proof:
   `repo-safe` — the smokes `depcruise-foundations-entry` and `depcruise-foundations-layers`.
4. A class workspace lints at the class tier: a fixture at the estate's limits but over the
   class's fails, and each rule of what a file imports and reads refuses its case. Proof:
   `repo-safe` — the oak-eslint configuration's integration tests, and the smoke
   `foundations-eslint-config`, which builds the configuration from an `eslint.config.ts` as a
   workspace does and lints planted packages through it.
5. A class workspace breaks its coverage and mutation thresholds when a test is removed.
   Proof: `repo-safe` — the first class workspace's gates, red first.
6. A class workspace compiles under the class profile. Proof: `repo-safe` — the profile's
   type-check, red first.

## Todos

Slices at pickup, each a single-story PR within the default round budget:

- The class's compiler profile (Axis 3), reconciled with the one-base ruling.

## Edge-case ledger

No row. A row: date, the class workspace, the measure or rule, what the atom's contract
required, the disposition (reshaped; value change proposed to the owner with the card's
pointer; refused as an artificial split).

## Out of scope

- Where class workspaces sit in the tree: ADR-041 binds it, in its amendment.
  The class binds shape, not placement.
- Reshaping existing `packages/core/*` members — the CF reconstruction account
  supplies all ten responsibility dispositions. Each is its own bounded slice;
  no whole-workspace rename or present shape establishes qualification, and none
  supplies a reference population for loosening this class.
- The repo-wide report-only directory-concentration signal proposed in July
  2026 — still an unratified proposal, unaffected by the class.
- The atom register and the conformance instrument themselves — the
  programme's tranche one; this node gives them a container contract.
