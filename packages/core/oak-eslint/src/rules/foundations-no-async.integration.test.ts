import { beforeAll, describe, expect, it } from 'vitest';

import {
  foundationsBlocks,
  loadFoundationsRules,
  reportsOf,
  RULES_LOAD_LIMIT_MS,
} from '../configs/test-helpers/foundations-fixture.js';
import { lintFixture } from '../configs/test-helpers/lint-fixture.js';

/** What can reject is refused in the foundations, through their whole configuration. */

const REFUSED = { line: 2, section: 'nothing-that-waits' };

/** Lints a text from its second line, so that a report's line is its own. */
function reports(code: string, folder = 'parts', file = 'a/index.ts') {
  const { messages } = lintFixture(foundationsBlocks(folder), `\n${code}`, file);
  return reportsOf('foundations-no-async', messages);
}

beforeAll(loadFoundationsRules, RULES_LOAD_LIMIT_MS);

describe('foundations-no-async', () => {
  it.each([
    'export async function load() { run(); }',
    'export const load = async () => { run(); };',
    'export const loader = { async load() { run(); } };',
    'export class Loader { async load() { run(); } }',
    'export async function* load() { yield 1; }',
    'await run();',
    'for await (const item of row) { run(item); }',
    'await using held = run(); run(held);',
    'export const held = new Promise(run);',
    'export const held = Promise.resolve(1);',
    'export const held = new globalThis.Promise(run);',
    'export function load(): Promise<number> { return run(); }',
    'export type Held = Promise<number>;',
    'value.then(run);',
    "value['then'](run);",
    'value[`then`](run);',
    'value?.then(run);',
    'export type Held = PromiseLike<number>;',
    'export type Held = Awaited<number>;',
    'export const next = value.then;',
    'run(value.catch);',
    'value.finally(run);',
    "run(value['catch']);",
    'const { then } = value; run(then);',
  ])('refuses: %s', (code) => {
    expect(reports(code)).toStrictEqual([REFUSED]);
  });

  it.each([
    'export function* load() { yield 1; }',
    'function then() { run(); } then();',
    'run(value.thenable);',
    'export const later = { then: 1 };',
    'for (const item of row) { run(item); }',
    'using held = run(); run(held);',
    'value.next(run);',
  ])('passes: %s', (code) => {
    expect(reports(code)).toStrictEqual([]);
  });

  it.each([
    ['parts', 'a/index.ts'],
    ['parts', 'a/index.unit.test.ts'],
    ['parts', 'vitest.config.ts'],
    ['top', 'heap/a/index.ts'],
  ])('is on in %s, %s', (folder, file) => {
    expect(reports('async function load() { run(); }', folder, file)).toStrictEqual([REFUSED]);
  });

  it('is off in proofs, which starts processes', () => {
    expect(reports('async function load() { run(); }', 'proofs', 'timing/run.ts')).toStrictEqual(
      [],
    );
  });
});

describe('code a string runs as a program', () => {
  it.each([
    ['no-eval', 'run(eval(text));'],
    ['no-new-func', 'run(new Function(text));'],
  ])('is refused by %s: %s', (rule, code) => {
    expect(lintFixture(foundationsBlocks('parts'), code, 'a/index.ts').ruleIds).toContain(rule);
  });
});
