/**
 * What a source file of the Capability Foundations may not read: any name its
 * host gives it, and the names of the language that read the clock, the
 * locale, chance, the collector or shared memory. An answer made from one of
 * them is not made from the arguments alone.
 */
import type { Linter } from 'eslint';
import globals from 'globals';

import { EXPORT_ALL_REFUSED } from './recommended.js';
import { STRICT_RESTRICTED_PROPERTIES } from './strict.js';

const HOST_READ =
  'foundations-nothing-from-the-host: a source file of the foundations reads a name its host ' +
  'gives it, or one of the language that reads the clock, the locale, chance, the collector or ' +
  'shared memory, so its answer is not made from its arguments alone. Take the value as a ' +
  'parameter. How: packages/foundations/README.md#nothing-from-the-host';

/**
 * The language's own names that read the clock, the locale, the collector or
 * shared memory, and `globalThis`, which reaches every name of the host.
 */
const LANGUAGE_READS = [
  'Atomics',
  'Date',
  'FinalizationRegistry',
  'Intl',
  'SharedArrayBuffer',
  'WeakRef',
  'globalThis',
];

/**
 * Every name Node gives a program beyond the language's own, from the
 * `globals` package (its `node` set holds none of the language's own names:
 * `foundations-reads.unit.test.ts` names some it must hold and some it must
 * leave), and the language's own names that read the host.
 */
export const HOST_GLOBALS: readonly string[] = [...Object.keys(globals.node), ...LANGUAGE_READS];

/** The members of a string, a number or a date that answer by the locale of the host. */
const LOCALE_MEMBERS = [
  'localeCompare',
  'toLocaleDateString',
  'toLocaleLowerCase',
  'toLocaleString',
  'toLocaleTimeString',
  'toLocaleUpperCase',
];

/**
 * The host's names refused in a source file, and `import.meta`, through which a
 * module reads where its host put it. A later entry of a rule replaces an
 * earlier one, so the members {@link STRICT_RESTRICTED_PROPERTIES} refuses, and
 * the strict configuration's refusal of `export *`, are stated again.
 */
export const hostReadRules = {
  'no-restricted-globals': ['error', ...HOST_GLOBALS.map((name) => ({ name, message: HOST_READ }))],
  'no-restricted-syntax': [
    'error',
    EXPORT_ALL_REFUSED,
    { selector: "MetaProperty[meta.name='import']", message: HOST_READ },
  ],
  'no-restricted-properties': [
    'error',
    ...STRICT_RESTRICTED_PROPERTIES,
    { object: 'Math', property: 'random', message: HOST_READ },
    ...LOCALE_MEMBERS.map((property) => ({ property, message: HOST_READ })),
  ],
} satisfies Linter.RulesRecord;
