/**
 * The rule that every package of the foundations that holds elements is built,
 * checked, tested and mutated as every other is: the scripts the root pipeline
 * runs are one text each, the test configuration is one text, and mutation
 * fails under a score of 100.
 *
 * @remarks
 * Pure: the list of layers, the tracked entries, the manifests and the
 * configurations are handed in. The texts are those of `parts`, the first
 * package; a package that changed one would drop a gate and stay green.
 *
 * @packageDocumentation
 */

import { isJsonObject, parseJsonTextResult } from '../../core/json.js';
import { type TrackedEntry } from '../../core/tracked-entries.js';
import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type Finding } from './foundations-findings.js';
import { holdsElements, packageFolders, readFolders, type Folder } from './foundations-folders.js';
import { type FoundationsLayers } from './foundations-layers.js';
import { manifestObject } from './foundations-manifest-reading.js';

/** The test configuration at a package's root. */
export const TEST_CONFIGURATION_FILE = 'vitest.config.ts';

/** The mutation configuration at a package's root. */
export const MUTATION_CONFIGURATION_FILE = 'stryker.config.json';

/** The scripts the root pipeline runs on a package, each with its one text. */
const SCRIPTS: readonly { readonly name: string; readonly text: string }[] = [
  { name: 'build', text: 'tsup && tsc --project tsconfig.build.json' },
  { name: 'type-check', text: 'tsc --project tsconfig.json --noEmit' },
  { name: 'test', text: 'vitest run --coverage' },
  { name: 'mutate', text: 'stryker run' },
];

/** The whole text of the test configuration, the same in every package: coverage fails under 100%. */
export const TEST_CONFIGURATION = `import { defineConfig } from 'vitest/config';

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

/** The score under which a mutation run fails. */
const BREAK = 100;

/**
 * Judge how each package that holds elements is run by the root pipeline.
 *
 * @param layers - The list of layers.
 * @param entries - Every tracked entry.
 * @param manifests - Every tracked `package.json`.
 * @param configurations - The tracked configurations at each package's root.
 * @returns For each such package, one finding for each script that is not its
 * one text, one for a test configuration that is missing or another text, and
 * one for a mutation configuration that is missing or does not break under 100.
 */
export function checkPipeline(
  layers: FoundationsLayers,
  entries: readonly TrackedEntry[],
  manifests: readonly ScanFile[],
  configurations: readonly ScanFile[],
): readonly Finding[] {
  const textOf = new Map(
    [...manifests, ...configurations].map(({ path, content }) => [path, content]),
  );
  return packageFolders(layers, readFolders(entries))
    .filter(({ kind }) => holdsElements(kind))
    .flatMap(({ folder }) => [
      ...checkScripts(folder, textOf),
      ...checkTestConfiguration(folder, textOf),
      ...checkMutationConfiguration(folder, textOf),
    ]);
}

function checkScripts(
  { path: folder }: Folder,
  textOf: ReadonlyMap<string, string>,
): readonly Finding[] {
  const path = `${folder}/package.json`;
  const manifest = manifestObject(textOf.get(path) ?? '');
  if (manifest === undefined) {
    return [];
  }
  const scripts = isJsonObject(manifest.scripts) ? manifest.scripts : {};
  return SCRIPTS.filter(({ name, text }) => scripts[name] !== text).map(({ name, text }) => ({
    rule: 'foundations-one-configuration' as const,
    path,
    what: `has a ${name} script that is not "${text}".`,
    cure: `Set the ${name} script to "${text}": the root pipeline runs it on every package alike.`,
  }));
}

function checkTestConfiguration(
  { path: folder }: Folder,
  textOf: ReadonlyMap<string, string>,
): readonly Finding[] {
  const path = `${folder}/${TEST_CONFIGURATION_FILE}`;
  const text = textOf.get(path);
  if (text === TEST_CONFIGURATION) {
    return [];
  }
  return [
    {
      rule: 'foundations-one-configuration',
      path,
      what: text === undefined ? 'is not tracked.' : 'is not the one text every package has.',
      cure:
        'Write the one test configuration, to the byte, as packages/foundations/parts has it: ' +
        'coverage fails under 100% in every package.',
    },
  ];
}

function checkMutationConfiguration(
  { path: folder }: Folder,
  textOf: ReadonlyMap<string, string>,
): readonly Finding[] {
  const path = `${folder}/${MUTATION_CONFIGURATION_FILE}`;
  const text = textOf.get(path);
  const parsed = text === undefined ? undefined : parseJsonTextResult(text, path);
  const configuration = parsed?.ok === true ? parsed.value : undefined;
  const thresholds = isJsonObject(configuration) ? configuration.thresholds : undefined;
  if (isJsonObject(thresholds) && thresholds.break === BREAK) {
    return [];
  }
  return [
    {
      rule: 'foundations-one-configuration',
      path,
      what:
        text === undefined
          ? 'is not tracked.'
          : `does not set thresholds.break to ${String(BREAK)}.`,
      cure:
        `Track the mutation configuration with thresholds.break at ${String(BREAK)}, as ` +
        'packages/foundations/parts has it: a mutant that survives fails the run.',
    },
  ];
}
