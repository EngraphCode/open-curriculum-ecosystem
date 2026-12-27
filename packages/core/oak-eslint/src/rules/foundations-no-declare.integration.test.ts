import { beforeAll, describe, expect, it } from 'vitest';

import {
  foundationsBlocks,
  loadFoundationsRules,
  reportsOf,
  RULES_LOAD_LIMIT_MS,
} from '../configs/test-helpers/foundations-fixture.js';
import { lintFixture } from '../configs/test-helpers/lint-fixture.js';

/** No file of the foundations declares a value it does not define. */

const REFUSED = { line: 2, section: 'no-value-declared-without-its-definition' };

/** Lints a text from its second line, so that a report's line is its own. */
function reports(code: string, folder = 'parts', file = 'a/index.ts') {
  const { messages } = lintFixture(foundationsBlocks(folder), `\n${code}`, file);
  return reportsOf('foundations-no-declare', messages);
}

beforeAll(loadFoundationsRules, RULES_LOAD_LIMIT_MS);

describe('foundations-no-declare', () => {
  it.each([
    'declare const performance: { now(): number };',
    'declare let clock: number;',
    'declare var process: unknown;',
    'export declare const size: number;',
    'declare function now(): number;',
    'declare class Clock {}',
    'declare abstract class Clock {}',
    'declare enum Mode { One }',
    'declare const enum Mode { One }',
    'declare namespace Host { const now: number; }',
    'declare module Host { const now: number; }',
    "declare module 'node:perf_hooks' { const now: number; }",
    'declare global { const now: number; }',
  ])('refuses: %s', (code) => {
    expect(reports(code)).toStrictEqual([REFUSED]);
  });

  it.each([
    'export const size = 1;',
    'export function now(): number { return 1; }',
    'export function same(one: number): number;\nexport function same(one: string): string;\nexport function same(one: unknown): unknown { return one; }',
    'export class Clock { readonly size = 1; }',
    'export interface Host { readonly now: number; }',
    'export type Host = { readonly now: number };',
    'export enum Mode { One }',
  ])('passes: %s', (code) => {
    expect(reports(code)).toStrictEqual([]);
  });

  const DECLARED = 'declare const performance: { now(): number };';

  it.each([
    ['parts', 'a/index.ts'],
    ['parts', 'a/index.unit.test.ts'],
    ['parts', 'vitest.config.ts'],
    ['top', 'heap/a/index.ts'],
    ['proofs', 'timing/run.ts'],
    ['proofs', 'timing/run.unit.test.ts'],
  ])('is on in %s, %s', (folder, file) => {
    expect(reports(DECLARED, folder, file)).toStrictEqual([REFUSED]);
  });
});
