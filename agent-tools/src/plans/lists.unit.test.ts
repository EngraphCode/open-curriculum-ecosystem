/** Proves that a run is held to what has to be proved: each row, each rule, and no other rule. */

import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { judgeList, readLists } from './lists.js';

const file = (name: string, list: unknown): { path: string; text: string } => ({
  path: `lists/${name}`,
  text: JSON.stringify(list),
});
const one = file('stage-1.json', { rows: [1, 12], rules: { 'known-type': 'error' } });
const two = file('stage-2.json', { rows: [5], rules: { 'too-long': 'warning' } });

const right = {
  name: 'one',
  mismatches: [],
  rows: [1, 12],
  found: [{ rule: 'known-type', severity: 'error' }],
} as const;
const other = {
  name: 'two',
  mismatches: [],
  rows: [5],
  found: [{ rule: 'too-long', severity: 'warning' }],
} as const;

describe('the lists of what must be proved', () => {
  it('hold a run in which each row has a case and each rule is broken', () => {
    expect(judgeList(unwrapOrThrow(readLists([one])), [right], ['known-type'])).toStrictEqual([]);
    expect(
      judgeList(unwrapOrThrow(readLists([one, two])), [right, other], ['known-type', 'too-long']),
    ).toStrictEqual([]);
  });

  it.each([
    ['a row with no case', { ...right, rows: [1] }, 'row 12 has no case'],
    ['a rule that nothing breaks', { ...right, found: [] }, 'no case breaks the rule known-type'],
    [
      'a row that is on no list',
      { ...right, rows: [1, 99, 12] },
      'the row 99 is on no list, and the case "one" cites it',
    ],
    [
      'a rule that is on no list',
      { ...right, found: [...right.found, ...other.found] },
      'the rule too-long is on no list, and the case "one" breaks it',
    ],
    [
      'a rule of another severity',
      { ...right, found: [{ rule: 'known-type', severity: 'warning' }] as const },
      'the rule known-type is on the list with the severity error, and the case "one" breaks it with the severity warning',
    ],
  ])('refuse %s, by name', (_, result, said) => {
    expect(judgeList(unwrapOrThrow(readLists([one])), [result], [])).toStrictEqual([said]);
  });

  it('refuse a rule of the ontology that no list has and no case breaks, by name', () => {
    const list = unwrapOrThrow(readLists([one]));

    expect(judgeList(list, [right], ['known-type', 'forgotten'])).toStrictEqual([
      'the rule forgotten is on no list, and no case breaks it',
    ]);
  });

  it('name a rule and a row once, however many cases have them', () => {
    const list = unwrapOrThrow(readLists([one]));
    const results = [right, other, { ...other, name: 'three' }];

    expect(judgeList(list, results, ['known-type', 'too-long'])).toStrictEqual([
      'the rule too-long is on no list, and the case "two" breaks it',
      'the row 5 is on no list, and the case "two" cites it',
    ]);
  });

  it.each([
    ['no rows', { rules: {} }, 'rows'],
    ['a row that is no number', { rows: ['1'], rules: {} }, 'rows'],
    ['a severity it does not know', { rows: [], rules: { a: 'fatal' } }, 'rules.a'],
    ['a word it does not know', { rows: [], rules: {}, ruls: {} }, 'ruls'],
  ])('are refused with %s', (_, list, named) => {
    const read = readLists([file('stage-1.json', list)]);
    const said = read.ok ? 'accepted' : read.error.message;

    expect(said).toMatch(/^lists\/stage-1\.json /u);
    expect(said).toContain(named);
  });

  it('are refused when they give one rule two severities', () => {
    const twice = file('stage-2.json', { rows: [], rules: { 'known-type': 'warning' } });

    const read = readLists([one, twice]);

    expect(read.ok ? 'accepted' : read.error.message).toContain('known-type');
  });

  it('are refused when one holds a rule twice', () => {
    const text = '{ "rows": [], "rules": { "a": "error", "a": "warning" } }';

    expect(readLists([{ path: 'lists/stage-1.json', text }])).toMatchObject({ ok: false });
  });
});
