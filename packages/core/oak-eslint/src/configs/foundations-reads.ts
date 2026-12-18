/**
 * What a source file of the Capability Foundations may not read, by two rules.
 * A name of the language whose answer is not made from the arguments alone,
 * because it reads the clock, the locale, chance, the collector or shared
 * memory, is refused as `foundations-answer-from-the-arguments`. A name that is
 * not the language's own, which a host gives a program, is refused as
 * `foundations-nothing-from-the-host`, and so is `globalThis`, the way to every
 * such name.
 *
 * @remarks
 * Each of `no-restricted-globals`, `no-restricted-properties` and
 * `no-restricted-syntax` is one rule with one list of options, and a later
 * entry of a rule replaces an earlier one, so both rules are entries of the
 * same lists, each name with the message of the rule it falls under.
 */
import type { Linter } from 'eslint';
import globals from 'globals';

import { EXPORT_ALL_REFUSED } from './recommended.js';
import { STRICT_RESTRICTED_PROPERTIES } from './strict.js';

const NOT_FROM_THE_ARGUMENTS =
  'foundations-answer-from-the-arguments: a source file of the foundations reads a name of the ' +
  'language whose answer is not made from its arguments alone: it reads the clock, the locale, ' +
  'chance, the collector or shared memory. Take the value as a parameter, and let the caller ' +
  'read it. How: packages/foundations/README.md#an-answer-from-the-arguments-alone';

const FROM_THE_HOST =
  'foundations-nothing-from-the-host: a source file of the foundations reads a name its host ' +
  "gives it, or reaches one through globalThis; neither is the language's own answer. Take a " +
  'value as a parameter. What only a runtime can do, such as reading a file, the calling ' +
  'application passes in as a parameter to the top-level capability that needs it; what the ' +
  'language itself can do is built as an element. ' +
  'How: packages/foundations/README.md#nothing-from-the-host';

/**
 * The language's own names whose answer is not made from the arguments alone:
 * they read the clock, the locale, the collector or shared memory.
 */
const LANGUAGE_NAMES_NOT_FROM_THE_ARGUMENTS: readonly string[] = [
  'Atomics',
  'Date',
  'FinalizationRegistry',
  'Intl',
  'SharedArrayBuffer',
  'WeakRef',
];

/**
 * Every name Node gives a program beyond the language's own, from the
 * `globals` package (its `node` set holds none of the language's own names:
 * `foundations-reads.unit.test.ts` names some it must hold and some it must
 * leave), and `globalThis`, which reaches every one of them.
 */
export const NAMES_FROM_THE_HOST: readonly string[] = [...Object.keys(globals.node), 'globalThis'];

/**
 * The members of a string, a number or a date that answer by the locale, not
 * from the arguments alone.
 */
const LOCALE_MEMBERS = [
  'localeCompare',
  'toLocaleDateString',
  'toLocaleLowerCase',
  'toLocaleString',
  'toLocaleTimeString',
  'toLocaleUpperCase',
];

/**
 * The names refused in a source file, each with the message of its rule, and
 * `import.meta`, through which a module reads where its host put it. A later
 * entry of a rule replaces an earlier one, so the members
 * {@link STRICT_RESTRICTED_PROPERTIES} refuses, and the strict configuration's
 * refusal of `export *`, are stated again.
 */
export const sourceReadRules = {
  'no-restricted-globals': [
    'error',
    ...LANGUAGE_NAMES_NOT_FROM_THE_ARGUMENTS.map((name) => ({
      name,
      message: NOT_FROM_THE_ARGUMENTS,
    })),
    ...NAMES_FROM_THE_HOST.map((name) => ({ name, message: FROM_THE_HOST })),
  ],
  'no-restricted-syntax': [
    'error',
    EXPORT_ALL_REFUSED,
    { selector: "MetaProperty[meta.name='import']", message: FROM_THE_HOST },
  ],
  'no-restricted-properties': [
    'error',
    ...STRICT_RESTRICTED_PROPERTIES,
    { object: 'Math', property: 'random', message: NOT_FROM_THE_ARGUMENTS },
    ...LOCALE_MEMBERS.map((property) => ({ property, message: NOT_FROM_THE_ARGUMENTS })),
  ],
} satisfies Linter.RulesRecord;
