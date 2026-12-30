---
name: oak-write-code
description: Write code and tests that hold everywhere. Use when you write, edit, review or mend code, a script, a hook, a schema, a test or tool configuration, or change a dependency, also after a gate refused it. Not for the refusal itself (commit-and-push).
---

<!-- Generated from `.agent/skills/domain-craft/write-code/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Write Code

## Applicability

- **Use when**: you are about to write, change or review code of any size: a module, a script, a hook, a schema, a test, a
  workspace's tool configuration or a dependency. So too when the cure of what a gate refused is a change of code.
- **Not for**: the refusal itself, and how to commit or push again (`commit-and-push`); proving how a page looks
  (`visual-verification`).
- **Right looks like**: input parsed once where it enters, a failure that its caller can name, and a test that would fail
  on any computer if the behaviour broke.
- **Wrong looks like**: a cast that quiets the compiler, a second copy with a note, a small script in JavaScript, a test
  that reads a file.

## Goal

The code does what was asked, its types and tests can be believed, and the next person finds one place to change.

## Before You Start

This skill holds what binds only code. What binds all work, and some rules on code, are in
`.agent/directives/principles.md`: open it too.
[Only in this repository](#only-in-this-repository) names the pages with more detail. Open the one that your change
falls under.

## Workflow

**The test comes first:** write the failing test before the code that makes it pass, and land both in one commit. In a
refactor, first see tests that prove the present behaviour pass, and add any that is missing; where a signature changes,
change the tests' calls first. Run the new test at once, and see it fail on the behaviour that it names. For behaviour
that works already, change the product to the wrong behaviour, see the test fail, and write the original text back by hand.
Step 7 has the rest.

**Put the logic in pure functions,** which take values, return a value and touch nothing else: their tests need only
values. Read files, settings, the network and the clock at the edge, and pass in what they gave.

1. **In Next.js work, read the installed package's own page before the first edit,** debugging included: the framework
   changes faster than what a model remembers.
   - The pages are in `node_modules/next/dist/docs/` of the workspace that uses Next.js, never the root's. Start at
     `index.md`: `01-app/` is the App Router, `02-pages/` the older Pages Router, `03-architecture/` the insides.
   - They win over memory, and other helpers come second. Next 16, for example, renamed `middleware.ts` to `proxy.ts`.
   - Cite the page where a choice in a plan or a review rests on it.
2. **Search before you write something that may exist already,** and before you say that nothing else needs it: above all
   a parser, a matcher, a validator, a stop of processes, a retry or a lock.
   - When a second place needs a type, a contract, a parser, a policy or a rule, give it one owner. Add no second copy
     with a note to join them later.
   - Validators, authentication and guards of paths and IO are joined in the same change, never after it: when two copies
     part, one stays open.
   - Open [`references/design.md`](../../../.agent/skills/domain-craft/write-code/references/design.md) when you find a second user, move code into a library, or
     replace or delete something.
3. **Define a closed list of values, a set of entities and their relations, or the shape of a record in a structured data
   file,** never in prose: a JSON Schema, data that one validates, or a machine-readable ontology. No program can check
   prose, so what rests on it drifts. [`references/design.md`](../../../.agent/skills/domain-craft/write-code/references/design.md) has the rest.
4. **Write TypeScript as ES modules, and run it from source.** JavaScript exists only compiled from TypeScript, since no
   type check reads what is written by hand.
   - Where it belongs and what to name it: [`references/design.md`](../../../.agent/skills/domain-craft/write-code/references/design.md).
   - Put new logic into a `.ts` module in a workspace's `src/`, where it is typed, linted and tested. A script or an entry
     file only calls it.
   - No CommonJS anywhere: no `.cjs` file, no `require`, no `module.exports`.
   - No dynamic `import()`: lint refuses it. Use a static import, or a module at an explicit boundary. One that must stay
     carries a recorded exemption where it stands.
   - Build no bridge between old and new: no shim, polyfill, renamed global, compatibility wrapper or any other mechanism
     whose purpose is to make old code work with a new contract. Replace the old code. If the replacement is not ready,
     leave the old code disabled.
   - Write a new hook in TypeScript, with no starter file written by hand in JavaScript. Such a file is a last resort
     anywhere, and those that survive are candidates for deletion, not templates. Where an entry point needs a built
     package, its TSDoc says so once.
   - Shell only where it saves much effort. A shell script that grows parsing or branching is ported to TypeScript.
     Python only now and then.
   - [Only in this repository](#only-in-this-repository) names the one place for JavaScript written by hand.
   - A code generator is product code, since its output is: the same types, lint, logger and tests. No gate
     exempts one as a "build script".
   - Write TSDoc on every file, function, data structure, class, constant and type. Where a generated type is missing,
     mend the generator and not its user. Let nothing rest on timing or on order by luck.
5. **Treat what comes from outside as `unknown` until a schema has validated it to the exact shape.** From then on use the
   validated type, and never widen it.
   - Every boundary that we own has a schema: content and configuration that we read, environment values, fetched data,
     tool inputs and outputs, hook and command inputs. Its examples come from real data.
   - `as Record<string, unknown>` validates nothing. If a shape of ours is truly open-ended, mend the design.
   - A check that lets something in tests everything that its decision rests on, such as the name and the kind: a symbolic
     link under an allowed name can pass a refusal of links.
   - Hold a table that is looked up by input text as a `Map`. A plain object also answers to `toString`.
   - Let the reader parse and the judge apply the policy. A reader that refuses what the policy should judge hides the
     news.
6. **Return a failure as `Result<T, E>`, never as a throw,** and handle each case by name where you call it.
   - We cannot control how somebody else's code fails, and do not try. Where a vendor's contract makes our code throw,
     wrap the call. If we do not need the callback, delete it. Add no further layers.
   - Where an error must leave a boundary, or a caught one is expressed anew, attach the cause. If the check of that is
     wrong for a sound design, correct its setting so that it still finds real faults. Never switch it off.
   - Let no failure vanish: no empty `catch`, even with a comment in it, no log and then on as before, no `null` or
     `undefined` that means "it failed". The message says what went wrong, why, and how to mend it.
   - Never put `void` before a promise: it swallows the rejection. A clean-up promise gets a `.catch` that leads to the
     error path.
   - Never join different HTTP statuses into one kind of error: a 404 is not a 451. Each surface has its own type of
     error.
   - A shared package returns the result, never creates a logger, and records no failure only in a log: the app that uses
     it knows what to record. [Only in this repository](#only-in-this-repository) says which code must also emit.
7. **Before you write or change a test, open [`references/tests.md`](../../../.agent/skills/domain-craft/write-code/references/tests.md).** These limits hold for
   every test:
   - A test that runs in our own process does no IO but standard input and output: not in the test, its helpers or the
     product code that it runs. Otherwise it proves the machine and not the code.
   - No test reads or changes `process.env`, an ambient env file, `process.cwd()`, a global object or the module cache.
   - A test gives the same result, count and assertions on every machine, alone and in any order.
8. **Lint the files that you change, by name, after each real edit,** while the cause is still in front of you. Where one
   has an old lint override, mend its cause. If the override covers a folder, first narrow it to the file.
   - Split a file that exceeds 250 lines, and a function that exceeds 50, by responsibility. A wider limit in a
     workspace's settings is a fault to mend, and no permission: [`references/design.md`](../../../.agent/skills/domain-craft/write-code/references/design.md), "A limit
     on size is reached", which has the tighter limits too. Never cut comments or documentation to get under one.

## Done When

- Nothing from outside is used before a schema has read it, and no cast stands in for one.
- Each failure is a value that the caller handles, with its cause kept.
- No behaviour has gained a second owner.
- Each test meets step 7, and fails when the behaviour that it names is broken.

## Only in this repository

- **For types and validation in detail, open** `.agent/directives/validation-strategy.md` and
  `docs/governance/typescript-practice.md`.
- **For tests, open** `.agent/directives/testing-strategy.md`: the kinds of test, fakes, refactoring, and what no test may
  do. `docs/engineering/testing-patterns.md` shows how to pass dependencies in.
- **Every built binary must have a smoke check,** and a new binary lands with its own; the older gap is recorded debt. A
  validator script is written only where no test can make the proof, which is basically never. Open `testing-strategy.md`
  before either.
- **Types, validators and data from the curriculum API are generated:** never edit them. Change the generator, run
  `pnpm sdk-codegen`, then `pnpm build`: `.agent/directives/schema-first-execution.md`.
- **In `apps/` and `packages/sdks/`, an exported async function emits** through the logger or the span that it was passed,
  or gives its reason in `// observability-emission-exempt: <reason>`, straight above it. Lint refuses one that does
  neither. Here this governs, by ADR-162 and the lint, and not the line in `principles.md` that no library logs. No
  other shared package logs, but for the logger's own.
- **JavaScript written by hand** stands only in `runtime-only-scripts/`, for a script that must run before `pnpm install`
  can. The bar for another exception is "high, high", and old JavaScript is no precedent: it is rewritten.
- **Curriculum content, images and files come only through the published API or its SDK,** never straight from the image
  host, even where the API gave you the address: only the API filters out what is not cleared for use. Where there is no
  API path, stop and ask the human engineer: `docs/governance/safety-and-security.md`, "Curriculum content sourcing".
- **A change to a dependency in a `package.json`, to `pnpm-lock.yaml`, `pnpm-workspace.yaml` or `.npmrc`,** a new package
  included, goes by the skill `update-dependencies`: its sign-off class first, and the rebuild from nothing before the
  pull request.
- **On a surface that people see,** every design value comes from the design system, and none is written by hand:
  `docs/governance/design-token-practice.md`. Text, spacing, focus rings and radii are in `rem` or `em`; `px` is
  only for a container's greatest width and the WCAG minimums, such as 44px for touch. Layouts must hold when text is at
  200% or more. Accessibility is a gate, not a review note: `docs/governance/accessibility-practice.md`. What shows before
  hydration must pass contrast like any other state.
- **The configuration of a workspace's tools** extends the shared bases in `@oaknational/workspace-config`, and never
  replaces them: a config of its own can drop a gate and nobody is told. `tsconfig.json` extends from the root. The Vitest
  config of E2E checks may be a workspace's own where the base's paths or setup files do not fit.
- **A claim about the EEF data** names its path in the data or is marked as reasoning: `docs/governance/DATA-SOURCES.md`,
  part 3.
- **`Result` and its helpers** are in the package `@oaknational/result`.
- **Every MCP tool has an input and an output schema.** Runtime checks written by hand stay for now, under the V1
  deadline, as an exception that is to be looked at again.
