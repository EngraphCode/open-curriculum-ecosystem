import { describe, expect, it } from 'vitest';

import { NAMES_FROM_THE_HOST } from './foundations-reads.js';

/**
 * The names from the host that a source file of the foundations may not read
 * are derived from the \`globals\` package, whose version the lockfile pins.
 * These cases name members the derivation must hold and members it must leave,
 * the language's own names among them, so a move of that package that changes
 * either is seen here.
 */
describe('the names from the host a source file may not read', () => {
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
    'globalThis',
  ])('holds %s', (name) => {
    expect(NAMES_FROM_THE_HOST).toContain(name);
  });

  it.each([
    'Atomics',
    'Date',
    'FinalizationRegistry',
    'Intl',
    'SharedArrayBuffer',
    'WeakRef',
    'Math',
    'Map',
    'Error',
    'JSON',
    'Number',
    'Array',
    'Object',
    'Symbol',
    'Promise',
  ])("leaves %s, a name of the language's own", (name) => {
    expect(NAMES_FROM_THE_HOST).not.toContain(name);
  });
});
