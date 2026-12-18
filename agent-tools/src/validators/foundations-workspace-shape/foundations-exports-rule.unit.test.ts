/**
 * Proves the source of `foundations-exports-rule.ts`, over packages each case
 * writes: that the exports are the elements, every one by its name and in one
 * form that names its folder.
 */
import { describe, expect, it } from 'vitest';

import { checkExports } from './foundations-exports-rule.js';

const LAYERS = { names: ['lower', 'upper'] };

/** The one form an element is exported in. */
function built(element: string) {
  return { types: `./dist/${element}/index.d.ts`, import: `./dist/${element}/index.js` };
}

/** A package that holds the elements given, judged with the manifest given. */
function check(folder: string, elements: readonly string[], manifest: unknown) {
  const at = `packages/foundations/${folder}`;
  const manifests = [{ path: `${at}/package.json`, content: JSON.stringify(manifest) }];
  const entries = [`package.json`, ...elements.map((element) => `${element}/index.ts`)].map(
    (path) => ({ path: `${at}/${path}`, mode: '100644' }),
  );
  return checkExports(LAYERS, entries, manifests);
}

const A = { './a': built('a') };

describe('checkExports', () => {
  it.each([
    { folder: 'lower', elements: ['a', 'b'] },
    { folder: 'lower', elements: ['d/a', 'e/b'] },
    { folder: 'upper', elements: ['capability/a'] },
  ])('passes $folder that exports its elements, $elements, by name', ({ folder, elements }) => {
    const exports = Object.fromEntries(
      elements.map((element) => [
        `./${element.slice(element.lastIndexOf('/') + 1)}`,
        built(element),
      ]),
    );
    expect(check(folder, elements, { exports })).toStrictEqual([]);
  });

  it.each([
    { folder: 'lower', element: 'd/a' },
    { folder: 'lower', element: 'd/e/a' },
    { folder: 'upper', element: 'capability/a' },
  ])('refuses $element of $folder exported under its path', ({ folder, element }) => {
    expect(
      check(folder, [element], { exports: { [`./${element}`]: built(element) } }),
    ).toStrictEqual([
      expect.objectContaining({ what: 'does not export its element ./a.' }),
      expect.objectContaining({
        what: `exports ./${element}, which is no element of the package.`,
      }),
    ]);
  });

  it('refuses an element in a division exported in a form that does not name its folder', () => {
    expect(check('lower', ['d/a'], { exports: A })).toStrictEqual([
      expect.objectContaining({
        what: 'exports ./a as other than {"types":"./dist/d/a/index.d.ts","import":"./dist/d/a/index.js"}.',
      }),
    ]);
  });

  it('refuses two elements of one name in a package, once, and says how it is mended', () => {
    const exports = { './a': built('d/a') };
    expect(
      check('lower', ['d/a', 'e/a', 'e/b'], { exports: { ...exports, './b': built('e/b') } }),
    ).toStrictEqual([
      {
        rule: 'foundations-where-an-element-sits',
        path: 'packages/foundations/lower/package.json',
        what: 'holds two or more elements named a: d/a, e/a.',
        cure: 'An element is imported by its name, so no two elements of a package share one. Rename one of them for what it is.',
      },
    ]);
  });

  it('passes the top that exports the proof of a capability beside its faces', () => {
    const exports = {
      './a': built('capability/a'),
      './proofs/capability': built('capability/proof'),
    };
    expect(check('upper', ['capability/a', 'capability/proof'], { exports })).toStrictEqual([]);
  });

  it('refuses the top that holds the proof of a capability and does not export it', () => {
    expect(
      check('upper', ['capability/a', 'capability/proof'], {
        exports: { './a': built('capability/a') },
      }),
    ).toStrictEqual([
      expect.objectContaining({
        what: 'does not export the proof of its capability ./proofs/capability.',
      }),
    ]);
  });

  it('refuses the proof of a capability exported in a form that does not name its folder', () => {
    const exports = { './a': built('capability/a'), './proofs/capability': built('capability/a') };
    expect(check('upper', ['capability/a', 'capability/proof'], { exports })).toStrictEqual([
      expect.objectContaining({
        what: 'exports ./proofs/capability as other than {"types":"./dist/capability/proof/index.d.ts","import":"./dist/capability/proof/index.js"}.',
      }),
    ]);
  });

  it.each([
    { folder: 'upper', elements: ['capability/a'] },
    { folder: 'lower', elements: ['capability/a', 'capability/proof'] },
  ])(
    'refuses ./proofs/capability in $folder, which holds no proof of it',
    ({ folder, elements }) => {
      const exports = {
        ...Object.fromEntries(
          elements.map((element) => [
            `./${element.slice(element.lastIndexOf('/') + 1)}`,
            built(element),
          ]),
        ),
        './proofs/capability': built('capability/proof'),
      };
      expect(check(folder, elements, { exports })).toStrictEqual([
        expect.objectContaining({
          what: 'exports ./proofs/capability, which is no element of the package.',
        }),
      ]);
    },
  );

  it('does not ask for the parts of an element', () => {
    expect(check('lower', ['a', 'a/p'], { exports: A })).toStrictEqual([]);
  });

  it('refuses an element that is not exported, and says how it is mended', () => {
    expect(check('lower', ['a', 'b'], { exports: A })).toStrictEqual([
      {
        rule: 'foundations-interface-file',
        path: 'packages/foundations/lower/package.json',
        what: 'does not export its element ./b.',
        cure: "A package's exports name each of its elements, by its name, the top's the proof of each capability that has one, as ./proofs/<capability>, and nothing else. Each joins them when it arrives, and leaves them when it goes.",
      },
    ]);
  });

  it('refuses a package of one element and no exports', () => {
    expect(check('lower', ['a'], {})).toStrictEqual([
      expect.objectContaining({ what: 'does not export its element ./a.' }),
    ]);
  });

  it.each(['.', './a/p', './package.json', './*', './d'])('refuses an export of %s', (name) => {
    expect(check('lower', ['a', 'a/p'], { exports: { ...A, [name]: built('a') } })).toStrictEqual([
      expect.objectContaining({ what: `exports ${name}, which is no element of the package.` }),
    ]);
  });

  it.each([
    './dist/a/index.js',
    { import: './dist/a/index.js' },
    { import: './dist/a/index.js', types: './dist/a/index.d.ts' },
    { ...built('a'), require: './dist/a/index.cjs' },
    built('b'),
    { types: './a/index.ts', import: './a/index.ts' },
  ])('refuses an element exported as %j', (form) => {
    expect(check('lower', ['a'], { exports: { './a': form } })).toStrictEqual([
      expect.objectContaining({
        what: 'exports ./a as other than {"types":"./dist/a/index.d.ts","import":"./dist/a/index.js"}.',
      }),
    ]);
  });

  it.each(['./dist/a/index.js', ['./dist/a/index.js'], null])(
    'refuses the exports %j, which name no subpath',
    (exports) => {
      expect(check('lower', ['a'], { exports })).toStrictEqual([
        expect.objectContaining({ what: 'has an exports that is not an object of subpaths.' }),
      ]);
    },
  );

  it.each([
    { stated: 'main', fields: { main: './dist/a/index.js' } },
    { stated: 'module', fields: { module: './dist/a/index.js' } },
    { stated: 'browser', fields: { browser: './dist/a/index.js' } },
    { stated: 'types', fields: { types: './dist/a/index.d.ts' } },
    { stated: 'typings', fields: { typings: './dist/a/index.d.ts' } },
    { stated: 'typesVersions', fields: { typesVersions: { '*': { a: ['./dist/a/index.d.ts'] } } } },
    { stated: 'bin', fields: { bin: { a: './dist/a/index.js' } } },
    { stated: 'imports', fields: { imports: { '#up': '../upper/capability/a/index.ts' } } },
    { stated: 'publishConfig.exports', fields: { publishConfig: { exports: {} } } },
    { stated: 'publishConfig.main', fields: { publishConfig: { main: './dist/a/index.js' } } },
    { stated: 'publishConfig.bin', fields: { publishConfig: { bin: './dist/a/index.js' } } },
  ])('refuses $stated, a second way in', ({ stated, fields }) => {
    expect(check('lower', ['a'], { exports: A, ...fields })).toStrictEqual([
      {
        rule: 'foundations-interface-file',
        path: 'packages/foundations/lower/package.json',
        what: `states ${stated}, a way in beside its exports.`,
        cure: 'Remove it: a package is entered by its exports and by nothing else.',
      },
    ]);
  });

  it.each([
    { publishConfig: { access: 'public' } },
    { publishConfig: 'x' },
    { sideEffects: false },
  ])('passes %j, which opens no way in', (fields) => {
    expect(check('lower', ['a'], { exports: A, ...fields })).toStrictEqual([]);
  });

  it('does not ask for the folders tools write', () => {
    expect(check('lower', ['a', 'dist/a'], { exports: A })).toStrictEqual([]);
  });

  it.each(['proofs', 'other'])('asks nothing of %s, which holds no element', (folder) => {
    expect(check(folder, ['a'], {})).toStrictEqual([]);
  });

  it('leaves a manifest that is missing, or no object, to the rules that refuse it', () => {
    expect(check('lower', ['a'], [])).toStrictEqual([]);
    const entries = [{ path: 'packages/foundations/lower/a/index.ts', mode: '100644' }];
    expect(checkExports(LAYERS, entries, [])).toStrictEqual([]);
  });
});
