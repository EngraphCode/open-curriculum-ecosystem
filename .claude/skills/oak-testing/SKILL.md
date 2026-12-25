---
name: oak-testing
description: Design code and its tests together. Use before you write a function, change behaviour, fix a bug, refactor, ship a command, server or package, or write, change, move, delete, judge or debug a test, fake or test runner. Not for gate refusals (gates).
---

<!-- Generated from `.agent/skills/domain-craft/testing/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Testing

## Applicability

- **Use when**: you will change what code does, a refactor or a new function included; you write, change, move, delete or judge a test; a test is failing or flaky; you set up a test runner; you ship a command, a server or a package.
- **Not for**: words, configuration or types alone, where no behaviour changes; a commit or push that a gate refused (`gates`).
- **Right looks like**: a test that could have been written before the code, and that fails when the behaviour is wrong.
- **Wrong looks like**: a test that repeats the code's steps, an in-process test that touches the disk, or one that was loosened to get a pass.

## Goal

A test describes a state of the system, and product code is the path that guides the system into it. The two are halves of one act of design, so they are designed together and land in one commit. At the end each behaviour that you changed has a proof that would fail if the behaviour were wrong, and that would still pass if the inside were rewritten well.

## Which page to open

Open the page for your act first, and another only when a step raises its question. What binds in every case stands on this page.

| You are about to                                                                                                               | Open                                                               |
| ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| **Change what code does**: add behaviour, mend a fault, refactor, or cut a delivery into tested pieces. Before any test exists | [`test-driven-development`](../../../.agent/skills/domain-craft/testing/references/test-driven-development.md) |
| Choose the level of a proof, or name a test file                                                                               | [`which-kind-of-test`](../../../.agent/skills/domain-craft/testing/references/which-kind-of-test.md)           |
| Write a fake, assert on what one recorded, or make a fixture                                                                   | [`fakes-and-ports`](../../../.agent/skills/domain-craft/testing/references/fakes-and-ports.md)                 |
| Show that a test catches the fault, or doubt that it does                                                                      | [`does-it-bite`](../../../.agent/skills/domain-craft/testing/references/does-it-bite.md)                       |
| Rewrite, delete or judge a test that exists, or find one failing or flaky                                                                 | [`an-existing-test`](../../../.agent/skills/domain-craft/testing/references/an-existing-test.md)               |
| Ship a command, a server or a package                                                                                          | [`smoke-checks`](../../../.agent/skills/domain-craft/testing/references/smoke-checks.md)                       |
| Set up a runner, or test a browser, the MCP protocol or a mutation                                                             | [`only-in-this-repository`](../../../.agent/skills/domain-craft/testing/references/only-in-this-repository.md) |

## Workflow

1. **Say the claim in one sentence**: what somebody at the boundary sees when the behaviour is right. The boundary is what a caller, a user or an output receives. Test nothing of how the inside is arranged; a unit test of what one function returns is no test of the inside.
2. **Choose the level.** Prove each claim once, at the lowest level that can prove it. Where a user's result rests on how parts are joined, add one proof above the unit level.
   - **Everything always needs a unit test, and everything must always be unit testable.** A higher proof never stands in for it, and claims only how the parts are joined. "Everything" is read as all product code that has behaviour: configuration, types and removed features get no test.
   - "Once" drops no check that another text requires, such as the smoke check of each built binary or the browser proofs of a UI.
3. **Make the code testable.** Move the logic into a pure function, and pass in what touches the outside: files, network, configuration, clock, scheduler.
   - If a test seems to need real IO or a mocked module, the product code lacks a seam. Refactoring it is part of the job, and never out of scope.
   - Never add a flag or an environment variable for a test that could switch a guard off in production.
4. **Write the test first, and see it fail for the right reason.** A defect gets the test that reproduces it. A refactor starts from passing tests, and adds the missing one first.
5. **Use the simplest fake.** A unit test has none: values in, result out. An integration test has simple ones, passed in as arguments, that return a constant or record what the product sends out.
6. **Write the code, and refactor with the test green.**
7. **Show that a test bites, if you add it for behaviour that exists already.** Change the code to the wrong behaviour, see exactly that test fail, and write the old text back by hand, never by a git command, which can lose work.
8. **Have it reviewed** by `test-expert`. A green run, a killed mutant or a copied pattern does not show that a test is good.
9. **Commit test and code together.** Every commit ends with every test passing. If one commit cannot do that, the slice is too big. After step 7, the commit's body names the change that you tried and its result.

**With a test that exists,** this binds in every case:

- **A bad test repeats the code's own steps or names,** so that it fails when the code is rewritten and never because the behaviour is wrong. Rewrite it as a description of the behaviour.
- **Delete a test only when no behaviour loses its only proof.** That holds too for a useless test, a test of types and a skipped one.
- **Never skip, retry or loosen a test, or raise its limit, to get a pass:** that hides the fault. Never change an expectation only because the code now does something else, unless that change was meant.

## Invariants

These bind every test and have no exception. Code that already breaks one is a defect, and no permission to do it again: mend it by a seam, or move the proof out of the process.

**What a test may touch.** A test that the test runner runs is in-process, unless it drives a separately running test instance of one of our systems over its protocol. The boundary decides, and never the file's name, its folder or the tool.

- **An in-process test never uses or creates IO other than stdio**, nor does a helper that it imports or the product code that it runs.
- **That bans** files, committed fixtures included; the network; sockets, loopback included, so also `request(app)`, which opens one; child processes and workers, and tools that start one; clocks and timers; the environment. Fixtures come in as imported modules or literals.
- **An out-of-process test may use IO** against its test instance, and still uses fakes where they serve better, such as in place of a slow operation or a real database. Only its harness starts the system. The check changes nothing around it.
- **A smoke check is a script outside the test runner,** so the bans on IO and on processes do not bind it. It may read and start the shipped form, with the fewest processes. It changes no code and builds nothing.
- **A validation script exists only where no isolated test can make the proof, which is basically never.** It never serves to get round these rules. It starts the fewest processes, changes no code and triggers no build.
- **No test reads or changes global state:** no `process.env`, `process.cwd()`, `.env` file, stubbed global, mocked module or faked timers. Only the entry point of an out-of-process check (runner configuration, global set-up, entry script) may read the environment, check it and pass it in.
- **No test reads the folder that holds the agents' own knowledge.** It moves, and a test of it proves no behaviour.

**What a test may claim.** Tests prove the behaviour of product code. They never constrain configuration or implementation. What the product sends out is its result, so the number and the content of what it sends may be asserted. None of these is a proof:

- **which questions the product asked of a collaborator,** how often or in what order, or a spy on something inside;
- **a value of our own configuration,** a flag's default, a pinned hash or pinned content, a reported counter. State a relation to an input that the test passes in. A value that carries a decision is held by one source and the record of that decision;
- **one flag's setting.** Test the engine that resolves the flags, once;
- **that a field or an ability is absent from a configuration object.** Drive the boundary and see that the thing does not come out;
- **a quality of written content:** that is held by how it is made and by a person's review, and never by a text search in a test;
- **types, a library's behaviour, or a fake's own answer;**
- **elapsed time under any limit:** it fails on a busy machine. Remove the assertion, and measure cost in a benchmark that blocks nothing;
- **the exact layout of printed or rendered text,** or a value that the human engineer may restyle: assert that one line holds both things, or pass in a probe value and look for it.

**How a test is written.** It is held to the same standard as product code, if anything a higher one, and every rule for product code binds it. Product code may change freely while it satisfies a well-written test.

- **No test is skipped, pending or conditional:** no `skipIf`, no branch around an assertion, no `catch` that swallows one, no fixture that varies with the machine. Mend the ambiguity in the product code. A table of literal cases is allowed.
- **To guard a shape before the assertions, use a guard that fails with a message** and never passes over: Vitest's `assert(ok, 'why')`, which also narrows the type, or `expect(shape, 'why').toBe(ok)`. Often you can assert the whole value, with nothing to guard.
- **A check that lacks what it needs,** such as a key, fails at once and says what to do.
- **No logic in a test.** A large fixture, an allowlist or a helper with branches belongs in product code, where the test reads it.
- **It imports only the code under test and simple fakes,** and never a factory or loader that reads configuration or does IO.
- **Before a captured answer becomes a fixture,** take out every credential and all personal or private data: what is committed can be published.
- **It stands alone:** no dependence on order or shared state, and no assertion of one operating system's spelling, such as a path with `/`.

## Done When

- Every behaviour that you changed has a unit test, and a proof above it where a user's result rests on how parts are joined.
- You saw each new test fail for the right reason, before the code or by step 7, and then pass.
- Test and code are in one commit, with every test passing.
- No behaviour lost its only proof, and no test was skipped, loosened or made conditional.
- `test-expert` has read the tests, and each finding is mended or answered.

## Failure Handling

- **These rules refuse the test that you want.** Ask where the property lives. What no allowed fake can see is held by the structure, such as a type or the place of a call. What needs a real process that no test instance offers is observed once by hand and recorded on the pull request, with the commands and what was seen.
- **A cure changes nothing that anybody can observe.** It can have no test of behaviour. Drop it, or record the decision.
- **The fault is in configuration.** No product test proves its cure. Exercise the boundary where it acts once, when you cure it, and record what you saw. From then on it is held by how it is made: a declared setting, or a check that fails at once.
- **A test would need a conditional because the code is meant to have two modes.** That is a question of design: take it to the coordinator before you write the test.
- **A test run collides with something live on the same machine.** The harness adapts, for instance with a free port. The live surface never pauses, and the guard is never weakened.

## Only in this repository

- **Names decide what runs:** `*.unit.test.ts` and `*.integration.test.ts` stand beside the code. A bare `*.test.ts` name is a defect. `*.e2e.test.ts` stands in `e2e-tests/`, and smoke scripts in `smoke-tests/`. A check that no CI task reaches is a defect.
- **The knowledge folder that no test reads** is `.agent/`.
- **Lint holds part of the invariants** and is looser than they are: it lets a test call `localhost` and lets `test-helpers/` read files. Both are still forbidden in-process.
- **A new built binary lands with its smoke check:** a script that proves what a user broadly does with the shipped form, called as production calls it.
