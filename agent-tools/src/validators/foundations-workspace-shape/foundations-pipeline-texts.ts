/**
 * The texts every package of the foundations that holds elements is built,
 * checked, tested and mutated with: those of `packages/foundations/parts`, the
 * first package.
 *
 * @remarks
 * Data only. `foundations-pipeline.ts` holds each package to them, so that a
 * package cannot drop or loosen a gate and stay green.
 *
 * @packageDocumentation
 */

/** The scripts a package runs, each with its one text: the root pipeline's, and lint's fix. */
export const SCRIPTS: readonly { readonly name: string; readonly text: string }[] = [
  { name: 'build', text: 'tsup && tsc --project tsconfig.build.json' },
  { name: 'type-check', text: 'tsc --project tsconfig.json --noEmit' },
  { name: 'lint:fix', text: 'eslint --max-warnings 0 --fix .' },
  { name: 'test', text: 'vitest run --coverage' },
  { name: 'mutate', text: 'stryker run' },
];

/** The whole text of the test configuration: coverage fails under 100%. */
export const TEST_CONFIGURATION = `import { defineConfig } from 'vitest/config';

/**
 * Coverage counts every source file of every element, each \`index.ts\` among
 * them, whether or not a test loads it, and fails under 100%.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['**/*.unit.test.ts', '**/*.integration.test.ts'],
    exclude: [
      '**/node_modules/**',
      'dist/**',
      'coverage/**',
      '.stryker-tmp/**',
      '**/*.e2e.test.ts',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text'],
      include: ['*/**/*.ts'],
      exclude: ['**/*.test.ts', 'dist/**', 'coverage/**', '.stryker-tmp/**'],
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    },
  },
});
`;

/** The whole text of the mutation configuration: a mutant that survives fails the run. */
const MUTATION_CONFIGURATION = `{
  "$schema": "./node_modules/@stryker-mutator/core/schema/stryker-schema.json",
  "packageManager": "pnpm",
  "plugins": ["@stryker-mutator/vitest-runner", "@stryker-mutator/typescript-checker"],
  "testRunner": "vitest",
  "vitest": { "configFile": "vitest.config.ts" },
  "checkers": ["typescript"],
  "tsconfigFile": "tsconfig.json",
  "mutate": ["*/**/!(*.test|*.d).ts"],
  "coverageAnalysis": "perTest",
  "reporters": ["clear-text", "progress"],
  "thresholds": { "high": 100, "low": 100, "break": 100 }
}
`;

/** The whole text of the compiler configuration that type-checks every file. */
const TYPE_CONFIGURATION = `{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "../../../tsconfig.base.json",
  "compilerOptions": {
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true
  },
  "include": ["**/*.ts"],
  "exclude": ["node_modules", "dist", "coverage", "reports", ".stryker-tmp"]
}
`;

/** The whole text of the compiler configuration that emits the declarations of the interfaces. */
const BUILD_TYPE_CONFIGURATION = `{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "lib": ["ES2023"],
    "types": [],
    "declaration": true,
    "declarationMap": true,
    "emitDeclarationOnly": true,
    "rootDir": ".",
    "outDir": "./dist"
  },
  "include": ["**/index.ts"],
  "exclude": ["node_modules", "dist", "coverage", "reports", ".stryker-tmp"]
}
`;

/** A configuration at a package's root that is one text in every package, and what it holds. */
export interface OneText {
  readonly file: string;
  readonly text: string;
  readonly holds: string;
}

/** The configurations at a package's root that are one text in every package. */
export const ONE_TEXTS: readonly OneText[] = [
  { file: 'vitest.config.ts', text: TEST_CONFIGURATION, holds: 'coverage fails under 100%' },
  {
    file: 'stryker.config.json',
    text: MUTATION_CONFIGURATION,
    holds: 'every source file is mutated, and a mutant that survives fails the run',
  },
  {
    file: 'tsconfig.json',
    text: TYPE_CONFIGURATION,
    holds: 'every file is type-checked, at the strictness of the tier',
  },
  {
    file: 'tsconfig.build.json',
    text: BUILD_TYPE_CONFIGURATION,
    holds: 'the declarations of every interface are emitted',
  },
];

/**
 * The settings of the `tsup` block of a package's manifest beside its `entry`,
 * which names the package's own interfaces.
 */
export const BUNDLE_SETTINGS = {
  outDir: 'dist',
  format: ['esm'],
  target: 'es2023',
  tsconfig: './tsconfig.build.json',
  sourcemap: true,
  splitting: false,
  clean: true,
} as const;
