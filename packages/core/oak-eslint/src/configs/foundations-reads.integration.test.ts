import globals from 'globals';
import { beforeAll, describe, expect, it } from 'vitest';

import {
  foundationsBlocks,
  loadFoundationsRules,
  refusals,
  RULES_LOAD_LIMIT_MS,
} from './test-helpers/foundations-fixture.js';

/**
 * Each bare global name a source file of the foundations may not read is
 * refused under exactly one of the two rules of what it reads, through the
 * whole configuration of a layer. Members, `import.meta` and imports of the
 * host's built-in modules are proved in `foundations-import-forms.integration.test.ts`.
 */

const NOT_FROM_THE_ARGUMENTS =
  'foundations-answer-from-the-arguments > an-answer-from-the-arguments-alone';
const FROM_THE_HOST = 'foundations-nothing-from-the-host > nothing-from-the-host';

/** The language's own names whose answer is not made from the arguments alone. */
const LANGUAGE_NAMES_NOT_FROM_THE_ARGUMENTS = [
  'Atomics',
  'Date',
  'FinalizationRegistry',
  'Intl',
  'SharedArrayBuffer',
  'WeakRef',
];

/**
 * The names a host gives a program: each name Node gives one, from the
 * `globals` package, and `globalThis`, through which a source file reaches
 * every one of them.
 */
const NAMES_FROM_THE_HOST = [...Object.keys(globals.node), 'globalThis'];

/** Our own refusals of a text in a source file of `parts`, each as its name and section. */
function refusalsInParts(code: string) {
  return refusals(foundationsBlocks('parts'), 'a/index.ts', code);
}

beforeAll(loadFoundationsRules, RULES_LOAD_LIMIT_MS);

describe('a name a source file of the foundations may not read', () => {
  it.each(LANGUAGE_NAMES_NOT_FROM_THE_ARGUMENTS)(
    '%s is refused once, as a name whose answer is not made from the arguments',
    (name) => {
      expect(refusalsInParts(`run(${name});`)).toStrictEqual([NOT_FROM_THE_ARGUMENTS]);
    },
  );

  it.each(NAMES_FROM_THE_HOST)('%s is refused once, as a name from the host', (name) => {
    expect(refusalsInParts(`run(${name});`)).toStrictEqual([FROM_THE_HOST]);
  });
});
