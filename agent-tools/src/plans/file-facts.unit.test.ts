/** Proves what is said of the file of each plan. */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { NamedNode } from '@oaknational/graph-core/term';
import { describe, expect, it } from 'vitest';

import { fileFacts } from './file-facts.js';
import { PLAN, PLAN_BASE, REPOSITORY_BASE } from './vocabulary.js';

const term = (name: string) => namedNode(`${PLAN}${name}`);
const one = namedNode(`${PLAN_BASE}one`);
const two = namedNode(`${PLAN_BASE}two`);
const criterion = namedNode(`${PLAN_BASE}one#c1`);
const path = 'work-plans/same.md';

const heldIn = (plan: NamedNode, repository: string) =>
  quad(plan, term('heldIn'), namedNode(`${REPOSITORY_BASE}${repository}`));

const factsOf = (plan: NamedNode) => [
  quad(namedNode(`${plan.value}/file`), term('holds'), plan),
  quad(namedNode(`${plan.value}/file`), term('filePath'), literal(path)),
];

describe('the facts of a file', () => {
  it('are its path from the root, with its folder, and the plan that it holds', () => {
    const origins = new Map([[one.value, { repository: 'alpha', path }]]);

    expect(fileFacts([heldIn(one, 'alpha')], origins)).toStrictEqual(factsOf(one));
  });

  it('are those of two files, where two repositories have a plan at one path', () => {
    const origins = new Map([
      [one.value, { repository: 'alpha', path }],
      [two.value, { repository: 'beta', path }],
    ]);

    expect(fileFacts([heldIn(one, 'alpha'), heldIn(two, 'beta')], origins)).toStrictEqual([
      ...factsOf(one),
      ...factsOf(two),
    ]);
  });

  it('are said once for a plan with a criterion, which is a part and has no file of its own', () => {
    const origin = { repository: 'alpha', path };
    const origins = new Map([
      [one.value, origin],
      [criterion.value, origin],
    ]);
    const quads = [
      heldIn(one, 'alpha'),
      quad(one, term('hasCriterion'), criterion),
      quad(criterion, term('text'), literal('The terms load')),
    ];

    expect(fileFacts(quads, origins)).toStrictEqual(factsOf(one));
  });
});
