/**
 * Proves the source of `foundations-pipeline.ts`, over packages each case
 * writes: the scripts the root pipeline runs, the one test configuration, and
 * the break of a mutation run.
 */
import { describe, expect, it } from 'vitest';

import { checkPipeline } from './foundations-pipeline.js';
import { BUNDLE_SETTINGS, ONE_TEXTS, TEST_CONFIGURATION } from './foundations-pipeline-texts.js';

const LAYERS = { names: ['lower', 'upper'] };

const SCRIPTS = {
  build: 'tsup && tsc --project tsconfig.build.json',
  'type-check': 'tsc --project tsconfig.json --noEmit',
  lint: 'eslint --max-warnings 0 .',
  'lint:fix': 'eslint --max-warnings 0 --fix .',
  test: 'vitest run --coverage',
  mutate: 'stryker run',
};

const BUNDLE = { entry: { 'a/index': 'a/index.ts' }, ...BUNDLE_SETTINGS };

/** One package, with what each case changes of it: a configuration's text, or none. */
interface Given {
  readonly folder?: string;
  readonly scripts?: object;
  readonly tsup?: unknown;
  readonly texts?: Readonly<Record<string, string | undefined>>;
}

function check(given: Given = {}) {
  const { folder = 'lower', scripts = SCRIPTS, texts = {} } = given;
  const tsup = 'tsup' in given ? given.tsup : BUNDLE;
  const at = `packages/foundations/${folder}`;
  const manifests = [{ path: `${at}/package.json`, content: JSON.stringify({ scripts, tsup }) }];
  const configurations = ONE_TEXTS.flatMap(({ file, text }) => {
    const content = file in texts ? texts[file] : text;
    return content === undefined ? [] : [{ path: `${at}/${file}`, content }];
  });
  const entries = [...manifests, ...configurations, { path: `${at}/a/index.ts` }].map(
    ({ path }) => ({ path, mode: '100644' }),
  );
  return checkPipeline(LAYERS, entries, manifests, configurations);
}

const NONE = Object.fromEntries(ONE_TEXTS.map(({ file }) => [file, undefined]));

describe('checkPipeline', () => {
  it.each(['lower', 'upper', 'test-support'])('passes %s run as every package is', (folder) => {
    expect(check({ folder })).toStrictEqual([]);
  });

  it.each(['proofs', 'other'])('asks nothing of %s, which holds no element', (folder) => {
    expect(check({ folder, scripts: {}, tsup: undefined, texts: NONE })).toStrictEqual([]);
  });

  it.each([
    { name: 'build', text: 'tsup', expected: SCRIPTS.build },
    { name: 'type-check', text: 'tsc --noEmit', expected: SCRIPTS['type-check'] },
    { name: 'test', text: 'vitest run', expected: SCRIPTS.test },
    { name: 'mutate', text: 'stryker run --thresholds.break 0', expected: SCRIPTS.mutate },
    { name: 'lint:fix', text: 'eslint --fix .', expected: SCRIPTS['lint:fix'] },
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
    { file: 'vitest.config.ts', change: TEST_CONFIGURATION.replace('lines: 100', 'lines: 90') },
    { file: 'stryker.config.json', change: '{ "thresholds": { "break": 100 } }\n' },
    { file: 'tsconfig.json', change: '{ "extends": "../../../tsconfig.base.json" }\n' },
    { file: 'tsconfig.build.json', change: '{ "extends": "./tsconfig.json" }\n' },
  ])('refuses a $file that is missing, or another text', ({ file, change }) => {
    const { holds } = ONE_TEXTS.find((one) => one.file === file) ?? { holds: '' };
    const finding = (what: string) => ({
      rule: 'foundations-one-configuration',
      path: `packages/foundations/lower/${file}`,
      what,
      cure: `Write the one ${file}, to the byte, as packages/foundations/parts has it: in every package, ${holds}.`,
    });
    expect(check({ texts: { [file]: undefined } })).toStrictEqual([finding('is not tracked.')]);
    expect(check({ texts: { [file]: change } })).toStrictEqual([
      finding('is not the one text every package has.'),
    ]);
  });

  it.each([
    { change: 'missing', tsup: undefined },
    { change: 'that is not a mapping', tsup: ['dist'] },
    { change: 'with a setting changed', tsup: { ...BUNDLE, format: ['esm', 'cjs'] } },
    { change: 'with a setting dropped', tsup: { entry: BUNDLE.entry, outDir: 'dist' } },
    { change: 'with another setting', tsup: { ...BUNDLE, minify: true } },
  ])('refuses a tsup block $change', ({ tsup }) => {
    expect(check({ tsup })).toStrictEqual([
      {
        rule: 'foundations-one-configuration',
        path: 'packages/foundations/lower/package.json',
        what: 'has tsup settings, beside its entry, other than every package has.',
        cure: `Set the tsup block to its entry and ${JSON.stringify(BUNDLE_SETTINGS)}, as packages/foundations/parts has it: every package is built alike.`,
      },
    ]);
  });

  it('passes a tsup block whose entry names other interfaces', () => {
    expect(check({ tsup: { ...BUNDLE, entry: { 'b/index': 'b/index.ts' } } })).toStrictEqual([]);
  });

  it('leaves a manifest that is not an object to the rules of manifests', () => {
    const at = 'packages/foundations/lower';
    const manifests = [{ path: `${at}/package.json`, content: '[]' }];
    const configurations = ONE_TEXTS.map(({ file, text }) => ({
      path: `${at}/${file}`,
      content: text,
    }));
    const entries = [...manifests, ...configurations].map(({ path }) => ({ path, mode: '100644' }));
    expect(checkPipeline(LAYERS, entries, manifests, configurations)).toStrictEqual([]);
  });
});
