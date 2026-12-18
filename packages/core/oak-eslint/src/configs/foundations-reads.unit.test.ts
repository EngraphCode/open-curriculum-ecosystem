import { describe, expect, it } from 'vitest';

import { HOST_GLOBALS } from './foundations-reads.js';

/**
 * The names a source file of the foundations may not read are derived from the
 * \`globals\` package, whose version the lockfile pins. These cases name members
 * the derivation must hold and members it must leave, so a move of that
 * package that changes either is seen here.
 */
describe('the names of the host a source file may not read', () => {
  it.each([
    'process',
    'structuredClone',
    'setTimeout',
    'Buffer',
    'URL',
    'TextEncoder',
    'Temporal',
    'console',
    'global',
    'require',
    'Date',
    'Intl',
    'globalThis',
    'WeakRef',
    'FinalizationRegistry',
    'Atomics',
    'SharedArrayBuffer',
  ])('holds %s', (name) => {
    expect(HOST_GLOBALS).toContain(name);
  });

  it.each(['Math', 'Map', 'Error', 'JSON', 'Number', 'Array', 'Object', 'Symbol', 'Promise'])(
    'leaves %s, a name of the language that reads nothing of the host',
    (name) => {
      expect(HOST_GLOBALS).not.toContain(name);
    },
  );
});
