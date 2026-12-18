import { describe, expect, it } from 'vitest';

import { foundationsBlocks } from './test-helpers/foundations-fixture.js';
import { lintFixture } from './test-helpers/lint-fixture.js';

/**
 * What a file of the Capability Foundations may import, by the text of the
 * import, and what its source may read, each through the whole configuration of
 * the package it is in.
 */

const OURS =
  /(?<name>foundations-[a-z-]+): .* How: packages\/foundations\/README\.md#(?<section>[a-z-]+)$/u;

const OUT_OF_ITS_FOLDER = 'foundations-import-forms > an-import-out-of-its-folder';
const OWN_PACKAGE = 'foundations-own-package > an-import-of-its-own-package';
const FROM_THE_HOST = 'foundations-nothing-from-the-host > nothing-from-the-host';
const NOT_FROM_THE_ARGUMENTS =
  'foundations-answer-from-the-arguments > an-answer-from-the-arguments-alone';

/** Our own refusals of a text, each as its name and the section it links to. */
function refusals(config: ReturnType<typeof foundationsBlocks>, file: string, code: string) {
  return lintFixture(config, code, file)
    .messages.map((message) => OURS.exec(message.message)?.groups)
    .filter((groups) => groups !== undefined)
    .map(({ name, section }) => `${name} > ${section}`);
}

function refusalsOf(folder: string, file: string, specifier: string) {
  return refusals(
    foundationsBlocks(folder),
    file,
    `import { one } from '${specifier}';\nrun(one);`,
  );
}

describe('an import that reaches out of its folder', () => {
  it.each([
    ['steps', 'b/index.ts', '../c/index.js'],
    ['steps', 'b/index.ts', './../index.js'],
    ['steps', 'b/index.ts', './part/inner.js'],
    ['steps', 'b/index.ts', './build/inner/index.js'],
    ['steps', 'b/index.ts', './name'],
    ['steps', 'b/index.ts', './name.ts'],
    ['steps', 'b/index.ts', '.'],
    ['steps', 'b/index.ts', '..'],
    ['steps', 'b/index.ts', '/c/index.js'],
    ['steps', 'b/index.ts', 'file:///c.js'],
    ['steps', 'b/index.ts', 'data:text/javascript,0'],
    ['steps', 'b/index.ts', '#c'],
    ['steps', 'b/part/index.ts', '../index.js'],
    ['steps', 'b/build.ts', './index.js'],
    ['steps', 'b/build.ts', './helper.unit.test.js'],
    ['steps', 'b/index.unit.test.ts', './helper.js'],
    ['steps', 'b/index.unit.test.ts', './part/index.js'],
    ['steps', 'b/index.unit.test.ts', '../c/index.js'],
    ['steps', 'b/index.unit.test.ts', '#c'],
    ['steps', 'vitest.config.ts', '../vitest.shared.js'],
    ['steps', 'vitest.config.ts', './shared.unit.test.js'],
    ['proofs', 'refused/fixture.ts', '../timing/index.js'],
    ['proofs', 'refused/fixture.ts', '/timing/index.js'],
    ['proofs', 'refused/index.unit.test.ts', './helper.js'],
    ['parts', 'answer/a/index.ts', '../../rows/b/index.js'],
    ['parts', 'a/index.ts', '../../steps/b/index.js'],
    ['parts', 'a/index.unit.test.ts', '../../steps/b/index.js'],
  ])('in %s, %s is refused %s', (folder, file, specifier) => {
    expect(refusalsOf(folder, file, specifier)).toStrictEqual([OUT_OF_ITS_FOLDER]);
  });

  it.each([
    "import type { One } from '../c/index.js'; export type Two = One;",
    "import '../c/index.js';",
    "export { one } from '../c/index.js';",
    "export type { One } from '../c/index.js';",
    "export * from '../c/index.js';",
  ])('is refused in every form: %s', (code) => {
    expect(refusals(foundationsBlocks('steps'), 'b/index.ts', code)).toStrictEqual([
      OUT_OF_ITS_FOLDER,
    ]);
  });

  it('is told apart in a test, which enters through the interface', () => {
    const config = foundationsBlocks('steps');
    const messages = (file: string) =>
      lintFixture(config, "import '../c.js';", file).messages.map((report) => report.message);

    expect(messages('b/index.ts')).toStrictEqual([
      expect.stringContaining('foundations-import-forms: this import reaches beside its folder'),
    ]);
    expect(messages('b/b.test.ts')).toStrictEqual([
      expect.stringContaining(
        'foundations-import-forms: a test enters its folder through ./index.js and names no other file',
      ),
    ]);
  });
});

describe('an import of the file’s own package', () => {
  it.each([
    ['parts', 'answer/a/index.ts', '@oaknational/foundations-parts/rows/b'],
    ['parts', 'answer/a/index.ts', '@oaknational/foundations-parts'],
    ['parts', 'answer/a/index.unit.test.ts', '@oaknational/foundations-parts/rows/b'],
    ['top', 'heap/e/index.ts', '@oaknational/foundations/result/errors'],
    ['test-support', 'seeded/index.ts', '@oaknational/foundations-test-support/operations'],
    ['test-support', 'seeded/index.unit.test.ts', '@oaknational/foundations-test-support/rows'],
  ])('in %s, %s is refused %s', (folder, file, specifier) => {
    expect(refusalsOf(folder, file, specifier)).toStrictEqual([OWN_PACKAGE]);
  });

  it('is refused in whatever layer the list names', () => {
    const config = foundationsBlocks('between', ['parts', 'between', 'top']);
    const code = "import '@oaknational/foundations-between/b';";

    expect(refusals(config, 'a/index.ts', code)).toStrictEqual([OWN_PACKAGE]);
  });
});

describe.each(['parts', 'test-support', 'top'])(
  'what comes from outside the language, in %s',
  (folder) => {
    it.each(['node:fs', 'fs', 'fs/promises'])('an import of %s is refused', (specifier) => {
      expect(refusalsOf(folder, 'a/index.ts', specifier)).toStrictEqual([FROM_THE_HOST]);
    });

    it.each([
      'run(Date.now());',
      'run(new Date());',
      'run(new Intl.DateTimeFormat());',
      'run(Math.random());',
      'export const chance = Math.random;',
      'const { random } = Math; run(random);',
      'run(size.toLocaleString());',
      'run(day.toLocaleDateString());',
      'run(day.toLocaleTimeString());',
      'run(word.toLocaleUpperCase());',
      'run(word.toLocaleLowerCase());',
      'run(word.localeCompare(other));',
      'const { localeCompare } = word; run(localeCompare);',
      'run(new WeakRef(value));',
      'run(new FinalizationRegistry(run));',
      'run(Atomics.load(view, 0));',
      'run(new SharedArrayBuffer(8));',
    ])('a read whose answer is not made from the arguments is refused: %s', (code) => {
      expect(refusals(foundationsBlocks(folder), 'a/index.ts', code)).toStrictEqual([
        NOT_FROM_THE_ARGUMENTS,
      ]);
    });

    it.each([
      'run(globalThis.Date);',
      'run(globalThis.Intl);',
      'run(process.env);',
      'run(globalThis.process);',
      'run(performance.now());',
      'run(crypto.randomUUID());',
      'run(globalThis);',
      'run(global);',
      'run(structuredClone(value));',
      'run(atob(text));',
      'run(btoa(text));',
      'run(new TextEncoder());',
      'run(new TextDecoder());',
      'run(new URL(text));',
      'run(new URLSearchParams(text));',
      'run(new URLPattern(text));',
      'run(new DOMException(text));',
      'run(Temporal.Now);',
      'setTimeout(run, 1);',
      'run(queueMicrotask);',
      'run(Buffer.from(text));',
      'run(console);',
      'run(fetch);',
      'run(WebAssembly);',
      'run(__dirname);',
      'run(import.meta.url);',
    ])('a read of what the host gives is refused: %s', (code) => {
      expect(refusals(foundationsBlocks(folder), 'a/index.ts', code)).toStrictEqual([
        FROM_THE_HOST,
      ]);
    });
  },
);

describe.each([
  ['parts', 'a/index.unit.test.ts'],
  ['top', 'heap/a/index.unit.test.ts'],
  ['test-support', 'seeded/index.unit.test.ts'],
])('what comes from outside the language, in a test of %s', (folder, file) => {
  it.each(['node:fs', 'fs', 'fs/promises', 'node:vm', 'node:child_process', 'node:module'])(
    'an import of %s is refused',
    (specifier) => {
      expect(refusalsOf(folder, file, specifier)).toStrictEqual([FROM_THE_HOST]);
    },
  );
});

describe('an import that is lawful', () => {
  it.each([
    ['top', 'heap/e/index.ts', './part.js'],
    ['top', 'heap/e/index.ts', './build/index.js'],
    ['top', 'heap/e/index.ts', '@oaknational/foundations-steps/number-sift'],
    ['top', 'heap/e/index.ts', '@oaknational/foundations-parts/tree-arithmetic'],
    ['steps', 'b/index.unit.test.ts', './index.js'],
    ['steps', 'b/index.unit.test.ts', 'vitest'],
    ['steps', 'b/index.unit.test.ts', '@oaknational/foundations-test-support/seeded'],
    ['parts', 'a/index.ts', '@oaknational/foundations-parts-extra/x'],
    ['parts', 'a/index.ts', './filesystem.js'],
    ['parts', 'vitest.config.ts', 'node:fs'],
    ['proofs', 'timing/run.ts', 'node:fs'],
    ['proofs', 'timing/run.unit.test.ts', 'node:fs'],
    ['test-support', 'seeded/index.unit.test.ts', 'vitest'],
    ['proofs', 'timing/run.ts', 'fs'],
    ['proofs', 'timing/run.ts', '@oaknational/foundations-parts/tree-arithmetic'],
    ['proofs', 'timing/run.ts', '@oaknational/foundations-proofs/whole-domain'],
  ])('in %s, %s may import %s', (folder, file, specifier) => {
    expect(refusalsOf(folder, file, specifier)).toStrictEqual([]);
  });
});

describe('a read that is lawful', () => {
  it.each([
    ['parts', 'a/index.ts', 'export type Moment = Date;'],
    ['parts', 'a/index.ts', 'run(Math.trunc(size));'],
    ['parts', 'a/index.ts', 'run(Math.max(one, two));'],
    ['parts', 'a/index.ts', 'run(new Map());'],
    ['parts', 'a/index.ts', "run(new Error('none'));"],
    ['parts', 'a/index.ts', 'run(Number.isSafeInteger(size));'],
    ['parts', 'a/index.ts', 'export function Made(): void { run(new.target); }'],
    ['parts', 'a/index.ts', 'run(word.toUpperCase());'],
    ['parts', 'a/index.ts', 'export function run(process: number): number { return process; }'],
    ['top', 'heap/a/index.ts', 'run(host.performance);'],
    ['proofs', 'timing/run.ts', 'run(Date.now());'],
    ['parts', 'vitest.config.ts', 'run(Date.now());'],
  ])('in %s, %s may hold: %s', (folder, file, code) => {
    expect(refusals(foundationsBlocks(folder), file, code)).toStrictEqual([]);
  });
});

describe('what the strict configuration refuses is refused still', () => {
  it.each([
    ['no-restricted-properties', 'run(Object.keys(value));'],
    ['@typescript-eslint/no-require-imports', "import one = require('../c.js'); run(one);"],
    ['@typescript-eslint/no-require-imports', "run(require('../c.js'));"],
    [
      '@typescript-eslint/consistent-type-imports',
      "export function same(one: import('../c.js').One): void { run(one); }",
    ],
    ['@oaknational/no-dynamic-import', "run(import('../c.js'));"],
    ['@oaknational/no-dynamic-import', 'run(import(name));'],
  ])('by %s: %s', (rule, code) => {
    expect(lintFixture(foundationsBlocks('parts'), code, 'a/index.ts').ruleIds).toContain(rule);
  });

  it("export * from a module, with the strict configuration's own message", () => {
    const { messages } = lintFixture(
      foundationsBlocks('parts'),
      "export * from './c.js';",
      'a/index.ts',
    );

    expect(
      messages
        .filter((message) => message.ruleId === 'no-restricted-syntax')
        .map((message) => message.message),
    ).toStrictEqual([
      'Avoid export * from "module" syntax to improve tree shaking. Use named exports instead.',
    ]);
  });

  it('in a test, an import the shared test rules refuse', () => {
    const code = "import { load } from '@oaknational/x/runtime-config'; load();";

    expect(lintFixture(foundationsBlocks('parts'), code, 'a/a.test.ts').ruleIds).toContain(
      'no-restricted-imports',
    );
  });
});

describe('the rules of imports that read no file beyond the one linted', () => {
  it('refuses a namespace import in memory, where only the rules that read the disk are off', () => {
    const { ruleIds } = lintFixture(
      foundationsBlocks('steps'),
      "import * as one from './one.js';\nrun(one);",
      'b/index.ts',
    );

    expect(ruleIds).toContain('import-x/no-namespace');
  });
});
