/**
 * The shared test-file rules, in a module with no import-time IO: `shared.ts` builds
 * import-resolver settings when it loads (a working-directory read), and a test that
 * imports these rules must not consume that. `shared.ts` re-exports them, so every
 * workspace keeps its import path.
 */
import type { Linter } from 'eslint';

/**
 * Common rules for test files.
 *
 * ALL of these exceptions are problems, and need removing at the earliest opportunity.
 *
 * Structural limits (max-lines, max-lines-per-function) are temporarily relaxed for
 * test files.
 *
 * Tests may import workspace-local devDependencies, but they still must
 * declare those packages in the workspace manifest rather than relying on
 * the repo root toolchain.
 *
 * The `no-restricted-syntax` and `no-restricted-properties` entries below
 * enforce the lint-checkable part of what no test may do
 * (`.agent/directives/testing-strategy.md`) when ESLint runs: process.env and
 * process.cwd access, and vi.mock-family cache mutation, all at `error`.
 *
 * @see `docs/engineering/testing-patterns.md` for the dependency injection
 *   that takes the place of vi.mock
 * @see principles.md "No type shortcuts" — applies to test code equally
 * @see `.agent/directives/testing-strategy.md` — what no test may do, in full
 */
export const testRules = {
  'max-lines': ['error', 700],
  'max-lines-per-function': ['error', 1000],
  '@typescript-eslint/consistent-indexed-object-style': 'off',
  '@typescript-eslint/consistent-type-definitions': 'off',
  '@typescript-eslint/no-restricted-types': 'off',
  '@typescript-eslint/unbound-method': 'off',
  'import-x/no-extraneous-dependencies': [
    'error',
    {
      devDependencies: true,
      optionalDependencies: false,
      peerDependencies: false,
      includeTypes: false,
    },
  ],
  'import-x/no-named-as-default-member': 'off',
  // Hermetic-test enforcement: process.env / process.cwd access is
  // prohibited. Re-includes the ExportAllDeclaration selector from
  // `recommended` because per-file rule values replace rather than merge.
  'no-restricted-syntax': [
    'error',
    {
      selector: 'ExportAllDeclaration',
      message:
        'Avoid export * from "module" syntax to improve tree shaking. Use named exports instead.',
    },
    {
      selector: "MemberExpression[object.name='process'][property.name='env']",
      message:
        'Tests must not read or write process.env. Pass the values as literals. If the code reads the environment itself, make it take them as a parameter.',
    },
    {
      selector: "CallExpression[callee.object.name='process'][callee.property.name='cwd']",
      message:
        'Tests must not consume process.cwd(). Pass the path that the code needs as a literal, or inject a path resolver.',
    },
  ],
  // Module-cache / global-state manipulation: prohibited by
  // .agent/directives/testing-strategy.md, at `error` in the test files of
  // every workspace whose ESLint config applies these rules.
  'no-restricted-properties': [
    'error',
    {
      object: 'vi',
      property: 'mock',
      message:
        'vi.mock mutates the module cache, which tests must never do. Pass a simple fake into the code under test instead. If it takes none, give it a parameter for it.',
    },
    {
      object: 'vi',
      property: 'doMock',
      message:
        'vi.doMock mutates the module cache, which tests must never do. Pass a simple fake into the code under test instead. If it takes none, give it a parameter for it.',
    },
    {
      object: 'vi',
      property: 'stubGlobal',
      message:
        'vi.stubGlobal mutates global state. Pass the value or a simple fake into the code under test instead.',
    },
  ],
  // Host-local: this block names this estate's production factories and lives
  // only here.
  // Production-factory ceremony: tests must not import factories that
  // route through real SDK initialisation. Those that read `.env` files are
  // refused by the plugin's own rule, `no-env-files-in-tests`.
  // Applies at `error`. Workspaces carrying existing violations add a
  // per-file allowlist in their own `eslint.config.ts`; the backlog is
  // physically visible in config and each migration deletes a line.
  // Tracked by
  // `.agent/plans/architecture-and-infrastructure/current/test-ceremony-production-factory-audit.plan.md`.
  //
  // Workspaces that host the tests FOR these modules (http-observability
  // subject-under-test) also declare file-glob
  // overrides disabling this rule on those specific files.
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        {
          group: ['**/observability/http-observability', '**/observability/http-observability.js'],
          allowTypeImports: true,
          message:
            'Tests must not import createHttpObservability / createHttpObservabilityOrThrow — those factories route through real Sentry initialisation and register process listeners. Inject createFakeHttpObservability from test-helpers/observability-fakes instead. Type-only imports (`import type { HttpObservability }`) are permitted.',
        },
      ],
    },
  ],
} as const satisfies Linter.RulesRecord;
