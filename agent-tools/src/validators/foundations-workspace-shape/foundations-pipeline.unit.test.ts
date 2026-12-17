/**
 * Proves the source of `foundations-pipeline.ts`, over packages each case
 * writes: the scripts the root pipeline runs, the one test configuration, and
 * the break of a mutation run.
 */
import { describe, expect, it } from 'vitest';

import { checkPipeline } from './foundations-pipeline.js';

const LAYERS = { names: ['lower', 'upper'] };

const SCRIPTS = {
  build: 'tsup && tsc --project tsconfig.build.json',
  'type-check': 'tsc --project tsconfig.json --noEmit',
  lint: 'eslint --max-warnings 0 .',
  test: 'vitest run --coverage',
  mutate: 'stryker run',
};

const TEST_CONFIGURATION = `import { defineConfig } from 'vitest/config';

/**
 * Coverage counts every source file of every element, each \`index.ts\` among
 * them, whether or not a test loads it, and fails under 100%.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['**/*.unit.test.ts'],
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

const MUTATION_CONFIGURATION = JSON.stringify({
  testRunner: 'vitest',
  thresholds: { high: 100, low: 100, break: 100 },
});

/** One package, with what each case changes of it. */
interface Given {
  readonly folder?: string;
  readonly scripts?: object;
  readonly test?: string;
  readonly mutation?: string;
}

function check(given: Given = {}) {
  const { folder = 'lower', scripts = SCRIPTS } = given;
  const { test, mutation } = {
    test: TEST_CONFIGURATION,
    mutation: MUTATION_CONFIGURATION,
    ...given,
  };
  const at = `packages/foundations/${folder}`;
  const manifests = [{ path: `${at}/package.json`, content: JSON.stringify({ scripts }) }];
  const configurations = [
    ...(test === undefined ? [] : [{ path: `${at}/vitest.config.ts`, content: test }]),
    ...(mutation === undefined ? [] : [{ path: `${at}/stryker.config.json`, content: mutation }]),
  ];
  const entries = [...manifests, ...configurations, { path: `${at}/a/index.ts` }].map(
    ({ path }) => ({ path, mode: '100644' }),
  );
  return checkPipeline(LAYERS, entries, manifests, configurations);
}

describe('checkPipeline', () => {
  it.each(['lower', 'upper', 'test-support'])('passes %s run as every package is', (folder) => {
    expect(check({ folder })).toStrictEqual([]);
  });

  it.each(['proofs', 'other'])('asks nothing of %s, which holds no element', (folder) => {
    expect(check({ folder, scripts: {}, test: undefined, mutation: undefined })).toStrictEqual([]);
  });

  it.each([
    { name: 'build', text: 'tsup', expected: SCRIPTS.build },
    { name: 'type-check', text: 'tsc --noEmit', expected: SCRIPTS['type-check'] },
    { name: 'test', text: 'vitest run', expected: SCRIPTS.test },
    { name: 'mutate', text: 'stryker run --thresholds.break 0', expected: SCRIPTS.mutate },
  ])('refuses a $name script of "$text", and one that is missing', ({ name, text, expected }) => {
    const finding = {
      rule: 'foundations-one-configuration',
      path: 'packages/foundations/lower/package.json',
      what: `has a ${name} script that is not "${expected}".`,
      cure: `Set the ${name} script to "${expected}": the root pipeline runs it on every package alike.`,
    };
    expect(check({ scripts: { ...SCRIPTS, [name]: text } })).toStrictEqual([finding]);
    const without = Object.fromEntries(Object.entries(SCRIPTS).filter(([key]) => key !== name));
    expect(check({ scripts: without })).toStrictEqual([finding]);
  });

  it.each([
    { change: 'missing', test: undefined, what: 'is not tracked.' },
    {
      change: 'a lower threshold',
      test: TEST_CONFIGURATION.replace('lines: 100', 'lines: 90'),
      what: 'is not the one text every package has.',
    },
  ])('refuses a test configuration $change', ({ test, what }) => {
    expect(check({ test })).toStrictEqual([
      {
        rule: 'foundations-one-configuration',
        path: 'packages/foundations/lower/vitest.config.ts',
        what,
        cure: 'Write the one test configuration, to the byte, as packages/foundations/parts has it: coverage fails under 100% in every package.',
      },
    ]);
  });

  it.each([
    { change: 'missing', mutation: undefined, what: 'is not tracked.' },
    {
      change: 'that breaks under 90',
      mutation: JSON.stringify({ thresholds: { break: 90 } }),
      what: 'does not set thresholds.break to 100.',
    },
    {
      change: 'with no thresholds',
      mutation: JSON.stringify({ testRunner: 'vitest' }),
      what: 'does not set thresholds.break to 100.',
    },
    { change: 'that is not JSON', mutation: '{', what: 'does not set thresholds.break to 100.' },
  ])('refuses a mutation configuration $change', ({ mutation, what }) => {
    expect(check({ mutation })).toStrictEqual([
      {
        rule: 'foundations-one-configuration',
        path: 'packages/foundations/lower/stryker.config.json',
        what,
        cure: 'Track the mutation configuration with thresholds.break at 100, as packages/foundations/parts has it: a mutant that survives fails the run.',
      },
    ]);
  });

  it('leaves a manifest that is not an object to the rules of manifests', () => {
    const at = 'packages/foundations/lower';
    const manifests = [{ path: `${at}/package.json`, content: '[]' }];
    const configurations = [
      { path: `${at}/vitest.config.ts`, content: TEST_CONFIGURATION },
      { path: `${at}/stryker.config.json`, content: MUTATION_CONFIGURATION },
    ];
    const entries = [...manifests, ...configurations].map(({ path }) => ({ path, mode: '100644' }));
    expect(checkPipeline(LAYERS, entries, manifests, configurations)).toStrictEqual([]);
  });
});
