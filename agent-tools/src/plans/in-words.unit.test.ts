/** Proves what stands in a message in the place of an address. */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import { describe, expect, it } from 'vitest';

import { inWords } from './in-words.js';
import { PLAN, PLAN_BASE, RDFS_LABEL, RULE_BASE } from './vocabulary.js';

const THEME = 'https://terms.example.org/theme/soil';
const origin = { repository: 'alpha', path: 'one.md' };
const graph = {
  quads: [
    quad(namedNode(`${PLAN_BASE}one`), namedNode(`${PLAN}title`), literal('Sow the seeds')),
    quad(namedNode(THEME), namedNode(RDFS_LABEL), literal('soil')),
  ],
  origins: new Map([
    [`${PLAN_BASE}one`, origin],
    [`${PLAN_BASE}c1`, origin],
    [`${PLAN_BASE}two`, { repository: 'beta', path: 'two.md' }],
  ]),
  wholes: new Set([`${PLAN_BASE}one`, `${PLAN_BASE}two`]),
  words: new Map([[`${PLAN}hasProof`, 'proofs']]),
};

describe('inWords', () => {
  it.each([
    [
      'a plan',
      `${PLAN_BASE}one under it is open.`,
      'Sow the seeds (alpha/one.md) under it is open.',
    ],
    ['a plan at the end', `End ${PLAN_BASE}one.`, 'End Sow the seeds (alpha/one.md).'],
    ['a plan with no title', `End (${PLAN_BASE}two)`, 'End (beta/two.md)'],
    ['a part', `Mend \`${PLAN_BASE}c1\``, 'Mend `Sow the seeds (alpha/one.md) at c1`'],
    ['a field', `Fill in ${PLAN}hasProof, now`, 'Fill in proofs, now'],
    ['a rule', `The rule ${RULE_BASE}one-vision: no`, 'The rule one-vision: no'],
    ['a thing with a label', `No ${THEME}`, 'No soil'],
    ['what a plan writes', 'No https://a.test/b?c=1', 'No https://a.test/b?c=1'],
  ])('names %s', (_, text, said) => {
    expect(inWords(text, graph)).toBe(said);
  });
});
