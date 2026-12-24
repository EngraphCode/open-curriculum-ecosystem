/** Proves that a print is held to what a case expects, line by line, up to the name of the rule. */

import { describe, expect, it } from 'vitest';

import type { PlanCheck } from './check-plans.js';
import { comparePrints, sectionsOf } from './prints.js';

const fault = {
  place: 'alpha/a.md',
  rule: 'proof-kind',
  severity: 'error',
  message: 'words',
} as const;
const check: PlanCheck = {
  rulesRan: true,
  faults: [
    { ...fault, part: '#c1', title: 'A plan', heldBy: 'proofs', field: 'kind' },
    { ...fault, rule: 'known-type' },
    { ...fault, rule: 'known-type' },
    { ...fault, rule: 'too-long', severity: 'warning' },
  ],
};
const ERRORS = `Errors (3)
- alpha/a.md#c1 (A plan) [proofs]: proof-kind
- alpha/a.md: known-type
- alpha/a.md: known-type
`;

const compare = (path: string, text: string, given = check): readonly string[] =>
  comparePrints([{ path, text }], sectionsOf(given));

describe('an expected print', () => {
  it.each([
    ['the errors', 'errors.txt', ERRORS],
    ['the errors with no line end at the end', 'errors.txt', ERRORS.trimEnd()],
    ['the errors saved with other line ends', 'errors.txt', ERRORS.replaceAll('\n', '\r\n')],
    ['the message too, which is not compared', 'errors.txt', ERRORS.replace(/kind$/mu, 'kind: x')],
    ['the tripwires', 'tripwires.txt', 'Tripwires (1)\n- alpha/a.md: too-long\n'],
  ])('is accepted with %s', (_, path, text) => {
    expect(compare(path, text)).toStrictEqual([]);
  });

  it('is accepted with none under a heading', () => {
    const none = { rulesRan: true, faults: [] };

    expect(compare('errors.txt', 'Errors (0)\nnone\n', none)).toStrictEqual([]);
  });

  it.each([
    ['another word in a title', 'A plan', 'One plan', 2],
    ['another field', '[proofs]', '[edges]', 2],
    ['another criterion', '#c1', '#c2', 2],
    ['another rule', 'proof-kind', 'proof-kinds', 2],
    ['another count', '(3)', '(2)', 1],
    ['a word after the heading', '(3)', '(3): x', 1],
  ])('is refused for %s, with its line', (_, was, is, line) => {
    expect(compare('errors.txt', ERRORS.replace(was, is))).toStrictEqual([
      expect.stringMatching(
        new RegExp(String.raw`^errors\.txt line ${String(line)}: expected `, 'u'),
      ),
    ]);
  });

  it('is refused for a line too few and for one too many', () => {
    expect(compare('tripwires.txt', 'Tripwires (1)\n')).toStrictEqual([
      'tripwires.txt line 2: expected nothing, and "- alpha/a.md: too-long" is printed',
    ]);
    expect(compare('tripwires.txt', 'Tripwires (1)\n- alpha/a.md: too-long\nnone')).toStrictEqual([
      'tripwires.txt line 3: expected "none", and nothing is printed',
    ]);
  });

  it('is refused when it is empty', () => {
    expect(compare('errors.txt', '')).not.toStrictEqual([]);
  });

  it('is refused for tripwires where a file could not be read and no rule was run', () => {
    expect(
      compare('tripwires.txt', 'Tripwires (0)\nnone', { rulesRan: false, faults: [] }),
    ).toContain('tripwires.txt line 1: expected "Tripwires (0)", and nothing is printed');
  });

  it.each([
    'in-progress.txt',
    'taken-long-ago.txt',
    'ready.txt',
    'not-ready.txt',
    'nobody-acting.txt',
    'map.txt',
  ])('is refused for %s where no answer was given', (path) => {
    expect(compare(path, 'Ready (0)')).toStrictEqual([
      `${path} line 1: expected "Ready (0)", and nothing is printed`,
    ]);
  });
});
