/**
 * Proves the source of `foundations-shape-rules.ts` with the folders it reads,
 * over listings each case writes: every limit one over and at it, what an
 * element and a part must hold, and where an element sits.
 */
import { describe, expect, it } from 'vitest';

import { LIMITS as THE_LIMITS } from './foundations-scope.js';
import { checkShape } from './foundations-shape-rules.js';

const LAYERS = { names: ['lower', 'upper'] };

/** Limits of the test's own, small enough that a case shows every file it counts. */
const LIMITS = { typescriptFiles: 2, files: 3, folders: 3 };

/** Paths under `packages/foundations`, as tracked files. */
function tracked(...paths: readonly string[]) {
  return paths.map((path) => ({ path: `packages/foundations/${path}`, mode: '100644' }));
}

/** An element, or a part: an interface and a test. */
function unit(path: string): readonly string[] {
  return [`${path}/index.ts`, `${path}/index.unit.test.ts`];
}

function check(...paths: readonly string[]) {
  return checkShape(LAYERS, LIMITS, tracked(...paths));
}

/** The rule and path of each finding, less the folder every path opens with. */
function refused(...paths: readonly string[]): readonly string[] {
  return check(...paths).map(
    ({ rule, path, what }) => `${path.replace('packages/foundations', '.')} ${rule}: ${what}`,
  );
}

const LIMIT = 'foundations-folder-at-its-limit';

/** How a file at a package's root that is not its own is mended. */
const ROOT_FILES =
  "A package's root holds package.json, README.md, eslint.config.ts, tsconfig.json, tsconfig.build.json, vitest.config.ts and stryker.config.json, and no other file. Move any other into the folder it belongs to, or give a tool its options in package.json.";
const INTERFACE = 'foundations-interface-file';
const PLACE = 'foundations-where-an-element-sits';

describe('checkShape, the limits', () => {
  it('refuses a folder over a limit, with the limit and how it is divided', () => {
    expect(check('proofs/a/1.ts', 'proofs/a/2.ts', 'proofs/a/3.ts')).toStrictEqual([
      {
        rule: LIMIT,
        path: 'packages/foundations/proofs/a',
        what: 'holds 3 TypeScript files; the limit is 2.',
        cure: 'Divide along conceptual boundaries. Each boundary is a folder, and each folder has one strictly defined interface.',
      },
    ]);
  });

  it.each([
    { of: 'TypeScript files', limit: 2, names: ['1.ts', '2.ts', '3.ts'] },
    { of: 'files', limit: 3, names: ['1.md', '2.md', '3.md', '4.md'] },
    { of: 'folders', limit: 3, names: ['1/a.md', '2/a.md', '3/a.md', '4/a.md'] },
  ])('refuses one over the limit of $of, and passes a folder at it', ({ of, limit, names }) => {
    const paths = names.map((name) => `proofs/x/${name}`);
    const over = `./proofs/x ${LIMIT}: holds ${String(limit + 1)} ${of}; the limit is ${String(limit)}.`;
    expect(refused(...paths)).toStrictEqual([over]);
    expect(refused(...paths.slice(1))).toStrictEqual([]);
  });

  it.each(['3.d.ts', '3.mts', '3.cts', '3.tsx', '3.d.mts', '3.unit.test.ts'])(
    'counts %s as a TypeScript file',
    (file) => {
      expect(refused('proofs/x/1.ts', 'proofs/x/2.ts', `proofs/x/${file}`)).toStrictEqual([
        `./proofs/x ${LIMIT}: holds 3 TypeScript files; the limit is 2.`,
      ]);
    },
  );

  it.each(['3.js', '3.ts.md', 'ts'])('does not count %s as a TypeScript file', (file) => {
    expect(refused('proofs/x/1.ts', 'proofs/x/2.ts', `proofs/x/${file}`)).toStrictEqual([]);
  });

  it.each([
    { where: 'an element', folder: './lower/a', prefix: 'lower/a/' },
    { where: 'a folder far down in proofs', folder: './proofs/a/b/c', prefix: 'proofs/a/b/c/' },
  ])('holds $where to the limit of files', ({ folder, prefix }) => {
    const names = ['index.ts', 'index.unit.test.ts', '1.md', '2.md'];
    expect(refused(...names.map((name) => prefix + name))).toStrictEqual([
      `${folder} ${LIMIT}: holds 4 files; the limit is 3.`,
    ]);
  });

  it.each([
    { where: 'the folder of the foundations', folder: '.', prefix: '' },
    { where: 'the root of a layer', folder: './lower', prefix: 'lower/' },
    { where: 'a folder far down in proofs', folder: './proofs/a/b/c', prefix: 'proofs/a/b/c/' },
  ])('holds $where to the limit of folders', ({ folder, prefix }) => {
    const paths = ['d/a/b.md', 'e/a/b.md', 'f/a/b.md', 'g/a/b.md'].map((path) => prefix + path);
    expect(
      check(...paths).filter(({ path }) => path === folder.replace('.', 'packages/foundations')),
    ).toStrictEqual([
      expect.objectContaining({ rule: LIMIT, what: 'holds 4 folders; the limit is 3.' }),
    ]);
  });

  it('holds an element and a part to the limits', () => {
    const element = [...unit('lower/a'), 'lower/a/b.ts'];
    const part = [...unit('lower/a/p'), 'lower/a/p/b.ts'];
    expect(refused(...unit('lower/a'), ...part)).toStrictEqual([
      `./lower/a/p ${LIMIT}: holds 3 TypeScript files; the limit is 2.`,
    ]);
    expect(refused(...element)).toStrictEqual([
      `./lower/a ${LIMIT}: holds 3 TypeScript files; the limit is 2.`,
    ]);
  });

  it('counts nothing outside the folder of the foundations', () => {
    const entries = ['1.ts', '2.ts', '3.ts'].flatMap((name) => [
      { path: `packages/core/a/${name}`, mode: '100644' },
      { path: `packages/foundations-x/${name}`, mode: '100644' },
    ]);
    expect(checkShape(LAYERS, LIMITS, entries)).toStrictEqual([]);
  });
});

/** An element of the lower layer holding its interface, its test, and the files given. */
function anElementWith(...files: readonly string[]) {
  return checkShape(
    LAYERS,
    THE_LIMITS,
    tracked(...unit('lower/a'), ...files.map((file) => `lower/a/${file}`)),
  );
}

describe('checkShape, with the limits the validator holds the foundations to', () => {
  it('passes an element of five TypeScript files, and refuses one of six', () => {
    expect(anElementWith('b.ts', 'c.ts', 'd.ts')).toStrictEqual([]);
    expect(anElementWith('b.ts', 'c.ts', 'd.ts', 'e.ts')).toStrictEqual([
      expect.objectContaining({
        path: 'packages/foundations/lower/a',
        what: 'holds 6 TypeScript files; the limit is 5.',
      }),
    ]);
  });

  it('passes an element of seven files, and refuses one of eight', () => {
    expect(anElementWith('b.md', 'c.md', 'd.md', 'e.md', 'f.md')).toStrictEqual([]);
    expect(anElementWith('b.md', 'c.md', 'd.md', 'e.md', 'f.md', 'g.md')).toStrictEqual([
      expect.objectContaining({
        path: 'packages/foundations/lower/a',
        what: 'holds 8 files; the limit is 7.',
      }),
    ]);
  });

  it('passes a layer of seven elements, and refuses one of eight', () => {
    const elements = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].flatMap((name) =>
      unit(`lower/${name}`),
    );
    expect(checkShape(LAYERS, THE_LIMITS, tracked(...elements.slice(2)))).toStrictEqual([]);
    expect(checkShape(LAYERS, THE_LIMITS, tracked(...elements))).toStrictEqual([
      expect.objectContaining({
        path: 'packages/foundations/lower',
        what: 'holds 8 folders; the limit is 7.',
      }),
    ]);
  });
});

describe('checkShape, how far down a folder goes', () => {
  it.each(['lower/a', 'lower/d/a', 'upper/capability/a'])(
    'passes an element at %s whose parts hold parts, to any depth',
    (element) => {
      const parts = ['p', 'p/q', 'p/q/r', 'p/s'].flatMap((part) => unit(`${element}/${part}`));
      expect(refused(...unit(element), ...parts)).toStrictEqual([]);
    },
  );

  it.each(['lower/a', 'upper/capability/a'])(
    'refuses a part of an element at %s, at any depth, with no interface or no test',
    (element) => {
      const parts = ['p', 'p/q'].flatMap((part) => unit(`${element}/${part}`));
      const deep = `${element}/p/q/r`;
      expect(refused(...unit(element), ...parts, `${deep}/a.ts`)).toStrictEqual([
        `./${deep} ${INTERFACE}: holds no index.ts.`,
        `./${deep} ${INTERFACE}: holds no test file.`,
      ]);
    },
  );

  it.each(['lower/d/e', 'lower/d/e/f', 'upper/capability/d', 'upper/capability/d/e'])(
    'passes a division in a division, its elements at %s',
    (division) => {
      expect(refused(...unit(`${division}/a`), ...unit(`${division}/b`))).toStrictEqual([]);
    },
  );

  it.each(['lower/d', 'upper/capability'])(
    'refuses %s, which holds elements beside a division, and passes each alone',
    (division) => {
      const beside = [...unit(`${division}/a`), ...unit(`${division}/b`)];
      const divided = [...unit(`${division}/e/a`), ...unit(`${division}/e/b`)];
      expect(refused(...beside)).toStrictEqual([]);
      expect(refused(...divided)).toStrictEqual([]);
      expect(refused(...beside, ...divided)).toStrictEqual([
        `./${division} ${PLACE}: holds elements beside a division.`,
      ]);
    },
  );

  it.each([
    { layer: 'lower', file: 'README.md' },
    { layer: 'upper', file: 'README.md' },
  ])('refuses a division of $layer that holds $file, and for that alone', ({ layer, file }) => {
    expect(
      check(`${layer}/d/${file}`, ...unit(`${layer}/d/a`), ...unit(`${layer}/d/b`)),
    ).toStrictEqual([
      {
        rule: PLACE,
        path: `packages/foundations/${layer}/d`,
        what: `holds elements, and ${file} beside them.`,
        cure: 'A division holds elements and no file of its own. Move the file into the element it belongs to. Or, if this folder is itself an element, give it its index.ts and its test.',
      },
    ]);
  });

  it('asks nothing of the folders of proofs but the limits', () => {
    expect(refused('proofs/a/b/c/d/e.ts', 'proofs/a/f.ts')).toStrictEqual([]);
  });
});

describe('checkShape, the interface', () => {
  it.each(['lower/a', 'lower/d/a', 'upper/capability/a'])(
    'refuses an element at %s, and a part of it, without its interface or its test',
    (element) => {
      const part = `${element}/p`;
      expect(refused(`${element}/a.ts`, `${part}/a.ts`)).toStrictEqual(
        [element, part].flatMap((path) => [
          `./${path} ${INTERFACE}: holds no index.ts.`,
          `./${path} ${INTERFACE}: holds no test file.`,
        ]),
      );
    },
  );

  it('passes an element whose only test is an integration test', () => {
    expect(check('lower/a/index.ts', 'lower/a/index.integration.test.ts')).toStrictEqual([]);
  });

  it.each(['index.test.ts', 'index.e2e.test.ts'])(
    'refuses an element whose only test, %s, the test configuration does not run',
    (test) => {
      expect(refused('lower/a/index.ts', `lower/a/${test}`)).toStrictEqual([
        `./lower/a/${test} ${INTERFACE}: is a test the test configuration does not run.`,
        `./lower/a ${INTERFACE}: holds no test file.`,
      ]);
    },
  );

  it.each(['index.mts', 'index.cts', 'index.tsx', 'index.d.ts'])(
    'refuses a second index file, %s',
    (file) => {
      const limits = { ...LIMITS, typescriptFiles: 3 };
      expect(
        checkShape(LAYERS, limits, tracked(...unit('lower/a'), `lower/a/${file}`)),
      ).toStrictEqual([
        {
          rule: INTERFACE,
          path: 'packages/foundations/lower/a',
          what: 'holds a second index file.',
          cure: 'Every element and every part has exactly one interface file, index.ts, and beside it a test file, whose name ends .unit.test.ts or .integration.test.ts.',
        },
      ]);
    },
  );

  it.each(['index.md', 'a-index.ts', 'indexes.ts'])(
    'does not take %s for an index file',
    (file) => {
      const limits = { ...LIMITS, typescriptFiles: 3 };
      expect(
        checkShape(LAYERS, limits, tracked(...unit('lower/a'), `lower/a/${file}`)),
      ).toStrictEqual([]);
    },
  );

  it.each([
    'a.ts',
    'index.ts',
    'types.d.ts',
    'a.unit.test.ts',
    'a.config.mts',
    '.config.ts',
    'tsup.config.ts',
    'a.config.ts',
    'a.js',
    'a.cjs',
    'a.json',
    '.npmrc',
    'tsconfig.other.json',
  ])("refuses %s at a package's root, which holds its own files alone", (file) => {
    expect(check(`lower/${file}`)).toStrictEqual([
      {
        rule: LIMIT,
        path: `packages/foundations/lower/${file}`,
        what: "is a file a package's root does not hold.",
        cure: ROOT_FILES,
      },
    ]);
  });

  it.each(['lower', 'upper', 'proofs'])('passes every file the root of %s may hold', (folder) => {
    const files = [
      'package.json',
      'README.md',
      'eslint.config.ts',
      'tsconfig.json',
      'tsconfig.build.json',
      'vitest.config.ts',
      'stryker.config.json',
    ];
    const limits = { typescriptFiles: 0, files: 0, folders: 1 };
    const entries = tracked(...files.map((file) => `${folder}/${file}`));
    expect(checkShape(LAYERS, limits, entries)).toStrictEqual([]);
  });
});

describe('checkShape, a test the configuration does not run', () => {
  it.each(['a.test.ts', 'a.e2e.test.ts', 'p/a.test.ts'])(
    'refuses %s beside an element and its test',
    (file) => {
      const paths = tracked(...unit('lower/a'), ...unit('lower/a/p'), `lower/a/${file}`);
      expect(checkShape(LAYERS, THE_LIMITS, paths)).toStrictEqual([
        {
          rule: INTERFACE,
          path: `packages/foundations/lower/a/${file}`,
          what: 'is a test the test configuration does not run.',
          cure: 'Name a test so that it ends .unit.test.ts or .integration.test.ts.',
        },
      ]);
    },
  );
});

describe('checkShape, JavaScript', () => {
  it.each([
    { file: 'lower/a/index.js', element: 'lower/a' },
    { file: 'lower/a/p/a.mjs', element: 'lower/a' },
    { file: 'upper/c/a/a.jsx', element: 'upper/c/a' },
  ])('refuses $file', ({ file, element }) => {
    expect(check(...unit(element), ...unit(`${element}/p`), file)).toStrictEqual([
      {
        rule: INTERFACE,
        path: `packages/foundations/${file}`,
        what: 'is JavaScript, which no type check and no interface holds.',
        cure: 'Write it in TypeScript.',
      },
    ]);
  });

  it('passes it in proofs, whose fixtures may need it, and passes JSON', () => {
    expect(refused('proofs/a/b.mjs', 'lower/a/a.json', ...unit('lower/a'))).toStrictEqual([]);
  });
});

describe('checkShape, the folders that tools write', () => {
  it.each(['dist', 'coverage', 'reports', '.turbo', '.stryker-tmp', 'node_modules'])(
    'takes %s at the root of a package for no element: its own rule refuses it',
    (folder) => {
      expect(refused(...unit('lower/a'), `lower/${folder}/b/index.js`)).toStrictEqual([]);
    },
  );

  it('takes node_modules in an element for no part, and dist there for one', () => {
    expect(refused(...unit('lower/a'), 'lower/a/node_modules/b.js')).toStrictEqual([]);
    expect(refused(...unit('lower/a'), 'lower/a/dist/b.ts')).toStrictEqual([
      `./lower/a/dist ${INTERFACE}: holds no index.ts.`,
      `./lower/a/dist ${INTERFACE}: holds no test file.`,
    ]);
  });
});

describe('checkShape, the name of a folder', () => {
  it('leaves the name of a part alone: no importer writes it', () => {
    expect(refused(...unit('lower/a'), ...unit('lower/a/A_part'))).toStrictEqual([]);
  });

  it.each([
    { element: 'lower/An-element', named: 'lower/An-element' },
    { element: 'lower/an_element', named: 'lower/an_element' },
    { element: 'lower/1-element', named: 'lower/1-element' },
    { element: 'upper/a.b/an-element', named: 'upper/a.b' },
  ])('refuses the folder named in $element', ({ element, named }) => {
    expect(check(...unit(element))).toStrictEqual([
      {
        rule: PLACE,
        path: `packages/foundations/${named}`,
        what: 'has a name that is not lower-case letters, digits and hyphens, opening with a letter.',
        cure: 'Rename the folder: its name is part of the specifier that an importer writes.',
      },
    ]);
  });
});

describe('checkShape, the root of a package over its limit', () => {
  it('divides a root of too many folders, as any other folder', () => {
    const elements = ['a', 'b', 'c', 'd'].flatMap((name) => unit(`lower/${name}`));
    expect(check(...elements)).toStrictEqual([
      {
        rule: LIMIT,
        path: 'packages/foundations/lower',
        what: 'holds 4 folders; the limit is 3.',
        cure: 'Divide along conceptual boundaries. Each boundary is a folder, and each folder has one strictly defined interface.',
      },
    ]);
  });

  it.each(['lower', 'proofs', 'other'])(
    'judges the files at the root of %s by name, each once',
    (folder) => {
      const files = ['1.json', 'package.json', '2.ts'].map((file) => `${folder}/${file}`);
      expect(check(...files)).toStrictEqual(
        ['1.json', '2.ts'].map((file) => ({
          rule: LIMIT,
          path: `packages/foundations/${folder}/${file}`,
          what: "is a file a package's root does not hold.",
          cure: ROOT_FILES,
        })),
      );
    },
  );

  it('caps the packages of the foundations, which no folder divides', () => {
    const packages = ['lower', 'upper', 'proofs', 'other'].map(
      (folder) => `${folder}/package.json`,
    );
    expect(check(...packages)).toStrictEqual([
      {
        rule: LIMIT,
        path: 'packages/foundations',
        what: 'holds 4 folders; the limit is 3.',
        cure: 'The foundations hold seven packages at most: their layers and proofs, so six layers at most. A package cannot be nested to make room. Build the work in a layer there is.',
      },
    ]);
  });

  it('caps the capabilities of the top layer', () => {
    const faces = ['a', 'b', 'c', 'd'].flatMap((name) => unit(`upper/${name}/face`));
    expect(check(...faces)).toStrictEqual([
      {
        rule: LIMIT,
        path: 'packages/foundations/upper',
        what: 'holds 4 folders; the limit is 3.',
        cure: 'The top layer holds seven capabilities at most, each a folder of public faces. Offer the face from a capability there is.',
      },
    ]);
  });
});

describe('checkShape, the proof of a capability', () => {
  it('passes a proof directly in a capability of the top, beside its faces, with parts', () => {
    const proof = [...unit('upper/capability/proof'), ...unit('upper/capability/proof/p')];
    expect(refused(...unit('upper/capability/a'), ...proof)).toStrictEqual([]);
  });

  it('refuses a proof of a capability with no interface or no test', () => {
    expect(refused(...unit('upper/capability/a'), 'upper/capability/proof/a.ts')).toStrictEqual([
      `./upper/capability/proof ${INTERFACE}: holds no index.ts.`,
      `./upper/capability/proof ${INTERFACE}: holds no test file.`,
    ]);
  });

  it('places a proof only directly in a capability: deeper, a folder named proof is a division', () => {
    expect(
      refused(...unit('upper/capability/d/proof/a'), ...unit('upper/capability/d/proof/b')),
    ).toStrictEqual([]);
  });
});

describe('checkShape, where an element sits', () => {
  it('takes a folder with a test of its own for an element, whatever its folders hold', () => {
    expect(refused('lower/a/index.unit.test.ts', ...unit('lower/a/p'))).toStrictEqual([
      `./lower/a ${INTERFACE}: holds no index.ts.`,
    ]);
  });

  it('refuses a public face at the root of the top layer, and passes one in a capability', () => {
    expect(refused(...unit('upper/capability/a'))).toStrictEqual([]);
    expect(refused(...unit('upper/a'), ...unit('upper/capability/b'))).toStrictEqual([
      `./upper/a ${PLACE}: is an element at the root of the top layer.`,
    ]);
  });

  it('refuses elements of a layer at its root beside a division, at the package, and passes each alone', () => {
    const folder = 'lower';
    const atTheRoot = [...unit(`${folder}/a`), ...unit(`${folder}/b`)];
    const divided = [...unit(`${folder}/d/a`), ...unit(`${folder}/d/b`)];
    expect(refused(...atTheRoot)).toStrictEqual([]);
    expect(refused(...divided)).toStrictEqual([]);
    expect(refused(...atTheRoot, ...divided)).toStrictEqual([
      `./${folder} ${PLACE}: holds elements at its root and in divisions.`,
    ]);
  });
});
