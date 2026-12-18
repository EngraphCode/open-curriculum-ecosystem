import globals from 'globals';
import { describe, expect, it } from 'vitest';

import { foundationsBlocks } from './test-helpers/foundations-fixture.js';
import { lintFixture } from './test-helpers/lint-fixture.js';

/**
 * Every name a source file of the foundations may not read falls under exactly
 * one of the two rules of what it reads, through the whole configuration of a
 * layer: a name of the language whose answer is not made from the arguments
 * alone, or a name that is not the language's own.
 */

const OURS =
  /(?<name>foundations-[a-z-]+): .* How: packages\/foundations\/README\.md#(?<section>[a-z-]+)$/u;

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
 * Every name refused: each name Node gives a program, from the `globals`
 * package, `globalThis`, and the language's own names above.
 */
const EVERY_REFUSED_NAME = [
  ...Object.keys(globals.node),
  'globalThis',
  ...LANGUAGE_NAMES_NOT_FROM_THE_ARGUMENTS,
];

/** The names refused that are not the language's own, `globalThis` among them. */
const NAMES_FROM_THE_HOST = EVERY_REFUSED_NAME.filter(
  (name) => !LANGUAGE_NAMES_NOT_FROM_THE_ARGUMENTS.includes(name),
);

/** Our own refusals of a text in a source file of `parts`, each as its name and section. */
function refusals(code: string) {
  return lintFixture(foundationsBlocks('parts'), code, 'a/index.ts')
    .messages.map((message) => OURS.exec(message.message)?.groups)
    .filter((groups) => groups !== undefined)
    .map(({ name, section }) => `${name} > ${section}`);
}

describe('a name a source file of the foundations may not read', () => {
  it.each(LANGUAGE_NAMES_NOT_FROM_THE_ARGUMENTS)(
    '%s is refused once, as a name whose answer is not made from the arguments',
    (name) => {
      expect(refusals(`run(${name});`)).toStrictEqual([NOT_FROM_THE_ARGUMENTS]);
    },
  );

  it.each(NAMES_FROM_THE_HOST)('%s is refused once, as a name from the host', (name) => {
    expect(refusals(`run(${name});`)).toStrictEqual([FROM_THE_HOST]);
  });
});
