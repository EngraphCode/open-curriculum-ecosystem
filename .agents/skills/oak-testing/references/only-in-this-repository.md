# Only in this repository

This page holds for the Open Curriculum Ecosystem alone. A repository that takes the skill over writes it anew.

## Tools

| For                            | Use                                                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Unit and integration tests     | Vitest; React Testing Library for components                                                                      |
| E2E checks of a server         | Supertest, only against a separately running server                                                               |
| E2E checks of the MCP protocol | The MCP client SDK. Keep these beside Supertest, which does not see how SSE is written on the wire                |
| E2E checks of a UI             | Playwright, against a production build                                                                            |
| Mutation                       | Stryker, by the root task `mutate`. `mutate:foundations` blocks for `packages/foundations`; the rest is on demand |

Compliance with the MCP protocol is also tested in process, by integration tests that call the handlers.

## What a commit shows

The pre-commit hook runs no tests, so a commit that it accepts does not show that they pass. Run the tests of your piece before you commit. The full check, at a push of code and in CI, runs them all.

## Where files stand

- **Vitest E2E checks:** `e2e-tests/*.e2e.test.ts`, run by the workspace's `test:e2e`.
- **Playwright checks:** the `testDir` and `testMatch` of the workspace's Playwright configuration, run by the scripts in its `package.json`.
- **Smoke checks:** `smoke-tests/`, matching the pattern that the workspace's runner uses.
- **Validation scripts:** the workspace that owns the contract, such as `agent-tools/src/validators/`. What they may do is in `.agent/directives/validation-strategy.md`, "Validators".

## Setting up Vitest

1. **Import and re-export `baseTestConfig`** from the `vitest` export of the workspace-config package, declared as a `workspace:*` development dependency and never reached by a relative path.
2. **If you need your own,** `exclude` must hold `'**/*.e2e.test.ts'`, since E2E checks would otherwise run with `pnpm test`, and `include` should name `*.unit.test.ts` and `*.integration.test.ts`.
3. **A workspace with E2E checks** also has `vitest.e2e.config.ts`, which extends `baseE2EConfig` from the `vitest-e2e` export or is its own, and a script `test:e2e`.
4. **A run that finds no test file fails,** and no configuration here turns that off. But one pattern of several that finds nothing is silent: remove it when files move.

More of this kind (`tsconfig`, ESLint's `projectService`, entry points) is in `docs/engineering/testing-patterns.md`, "Test Configuration Gotchas".

## A harness beside other sessions

Several sessions share this computer. A Playwright `webServer` takes a free port that its own process binds and keeps, and serves its build from it, so that no other server is tested by mistake. Global set-up hands the address to the workers. The harness sets its own observability values, and inherits none from `.env.local`.

## Browser proofs of a UI

A workspace that ships a UI has four: accessibility (Playwright and axe-core, WCAG 2.2 AA, no violation, both themes, blocking); visual comparison; responsive layout; and the light, dark and high-contrast themes. The practice is `docs/governance/accessibility-practice.md`. For an MCP App's HTML, serve the content straight to Playwright, then check it in the basic host (ADR-147).

## What lint refuses already

In `*.test.ts` files: skipped, focused and pending tests, `skipIf` and `runIf`; imports of file, process, worker and network modules; `process.env`, `process.cwd()` and `process.chdir()`; `vi.mock`, `vi.doMock`, `vi.stubGlobal` and the faked clock. A read of `.agent/` is refused as well.

**It does not see** a clock read in the test or in the code that it runs, IO inside a helper or the product code, `request(app)`, a conditional other than those two, or anything on the list of what is no proof. Those rest on you and on `test-expert`.

## Worked examples

- `docs/engineering/testing-patterns.md`: injection of dependencies, and rendered output.
- For a React component that fetches: a view that takes its state as props, and two lines that join it to the hook. The tests render the view with literal states (the pattern `view-binder-di-seam`).
- ADR-078, on injection for testing; ADR-161, on the checks of a pull request that reach no network.
- The human engineer's own words on testing, with their dates: `docs/engineering/testing-rulings.md`.
