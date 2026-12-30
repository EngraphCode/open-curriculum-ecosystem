# Tests: no IO, no conditions, and the cure in the product

Part of [the `write-code` skill](../SKILL-CANONICAL.md). Read this before you write, change or review a test, a fixture or a
test helper.

## Which kind of test

The testing strategy defines them. The process boundary decides, never the file's name.

| Kind | What it proves | File |
| --- | --- | --- |
| Unit test | The behaviour of one pure function, alone: no IO, no side effects, no fakes | `*.unit.test.ts`, beside the function |
| Integration test | How several units work together as code. It imports the code directly, does no IO, and uses only simple fakes, passed in as arguments | `*.integration.test.ts`, beside the point where the units are joined |
| E2E check | How a running system behaves over its protocol. It drives a test instance in another process | `*.e2e.test.ts` in `e2e-tests/`; in Playwright, `*.spec.ts` under its `testDir` |

- **All product code that has behaviour has a unit test,** and nothing above stands in for it. If it cannot have one, change
  the code until it can.
- **Where a user's result rests on how parts are joined,** add one proof above the unit test, an integration test or an E2E
  check, at the lowest level that can show it.

## Nothing from outside the process

- **Pass everything in.** No file, network, socket (loopback included), child process, real clock, real timer or start of an SDK; no `process.env`, no `process.cwd()` and no `.env` file. A fixture comes in as a module or a literal, a path as a
  literal, a time as a value or a clock passed in. A test that relies on timers uses the framework's fake timers.
- **Import only the code under test,** never a factory or a loader that reads settings or does IO. Its parsing is proven as a
  pure function.
- **Never pass in a real object that does IO.** Pass a harmless real one only where the asserted result depends on it.
- **Judge by the process and not by the file's name.** A test is out of process when it drives a separately running test
  instance of ours over its protocol. That one may use IO, and fakes too. Only its harness starts the system. Only its entry
  point reads the environment, which it checks, passes in and does not change.
- **Prove what needs the network out of process.** A check counts as a proof only if a task that CI runs can reach it.
- **Where a proof needs a real child process,** such as how it exits or takes a signal, make it once by hand and record what
  you saw, or let a validator prove it on itself, outside the in-process run. Never in a test.
- **Take no leave from older code.** That a test there reads a file is a fault to mend.

## The one red that you want

- **In test-first work the only red is a behaviour test that is meant to fail.** Build, types, lint, format, Markdown,
  dependencies and unused code stay green. A missing import, a broken type or a lint warning is no failing test: it proves
  nothing, and stops the others who share the tree.
- **When something else is red, make it green first,** with small typed seams that compile and fail in behaviour.
- **For a changed signature or a derived type,** the failing step is the compiler's error. It stays local, and is cured in the
  same change.

## When a test is hard to write

A test that wants a condition or a clever fake shows a fault in the product, or in how the tests are built. Change that, and
put no guard round the assertion.

| What you meet | What you change |
| --- | --- |
| The unit cannot be reached without its surroundings | Open a seam, take out a pure function, or split a wide dependency. If it takes a dependency already, pass it, and do not reach past it |
| The product has several modes | Make one unit for each, and test each |
| Settings are read at run time | Read them once at the entry point, and pass them in |
| An outside resource may be missing | Use a check out of process, which fails fast and says why |
| The surface under test is unsteady | Use a steady fake, or a check out of process |
| The ambiguity is meant | Settle the design before you add any test |

- **A unit test gets constants, and no fake.** An integration test gets simple fakes. One whose answer depends on its input
  meets the five conditions in the testing strategy.
- **To check an effect,** read as a value the record that a simple fake kept of what the product sent out. Assert return
  values, public behaviour or that record, and never which calls were made, how often or in what order.
- **To prove that something is not reached,** give that port a fake that would spoil the result, and assert the result. A
  count of calls is no proof. Choose the fake by the faulty version that somebody could really write:
  - **One that fails** suits a refusal, such as a token service after a refused sign-in. It is not enough where the code may
    swallow the failure.
  - **One that gives another answer** suits a kept value, such as a price that a slow service gave before. Code that asks
    again, and falls back on the kept value only when that fails, now gives the wrong value.
  - **One that never answers** suits a promise not to wait. Code that waits for it gives no result. Where the
    product gives up after a time, move the framework's fake timers past that time, and assert what the caller gets.
- **To prove that the right thing is kept,** let the fake answer by item, from a table, so that asking for the wrong item
  gives the wrong value. Ask for a second item in between, and then for the first again: code that keeps only the last item
  fails.
- **To prove that nothing was sent,** read the record of the output port: after a refused booking the mailer holds no
  message, and that empty record is the proof. Wait for the refusal first, and let a second case show that an accepted
  booking does put a message there.
- The test itself changes what the fake answers, between its own two calls. That is no answer in sequence, which moves with
  the number of calls.
- **What no fake can see** is code that asks, does not wait and throws the answer away. The structure holds that: one place
  that asks, reached only when nothing is kept.
- **Use no complex helper that the test does not own,** and write none. Put no complex logic in the test itself either: it
  would need a test of its own. Make the code and the test simpler.
- **When one change edits a copy of something and also the test that pins it, a pass proves nothing.** Read what changed in
  the test.
- **Name the behaviour as its user would,** so that a rewrite which keeps it stays green. Never assert a value of our own
  configuration or a constant.
- **Prove something about the product:** not the scaffolding, not that a name equals itself, and not that a fake returns what
  it was told to. A test that proves only a type goes as the testing strategy says.
- **Class a test by the boundary that it crosses, then cure it,** and make its name match. A suffix never decides the kind.
- **Clear every one of these faults from a suite before you call it sound.**

## The same result everywhere

- **Every assertion runs on every machine.** No `if` round an assertion or a registration, and no `try` and `catch` that
  swallows one: the test then passes because nothing was checked.
- **No test is skipped, pending or a todo:** mend it, or delete it where the testing strategy's section on which tests exist says so.
- **Never use `vi.mock`, `vi.doMock` or `vi.stubGlobal`:** pass the dependency in. A test that relies on timers uses the framework's fake timers, and puts the real ones back. Lint refuses `setSystemTime` in a file that never calls `useFakeTimers`. Never read or change `process.env`, an ambient env file, `process.cwd()`, a global object or the module cache.
- **To narrow a value, first lift the result out or parse it at the boundary.** Where a guard is still needed, it is an
  `expect` that carries a message, before the narrowed assertions. It fails where an `if` skips. It is not a throw.
- **Assert no one computer's spelling or ability,** such as a POSIX path or a symbolic link. Assert what holds on each, or name
  the host that the test forces.
- **Share no state between tests,** so that each passes alone and in any order.

## What else to open, and when

- **Before a smoke check, a validator script or a fake whose answer depends on its input:**
  `.agent/directives/testing-strategy.md`.
- **When you doubt whether a test describes behaviour or repeats the code,** or which level a proof belongs to:
  `.agent/directives/tdd-as-design.md`.
- **When you want the cycle worked through at each level,** or a file that you add to does IO already:
  `docs/engineering/testing-tdd-recipes.md`.
- **When code reaches for its own dependencies and must be given them instead:**
  `docs/architecture/architectural-decisions/078-dependency-injection-for-testability.md`.
