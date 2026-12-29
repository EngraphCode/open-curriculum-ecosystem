/** Proves where a value with no address, or with one that is no plan's, is said to be. */

import { blankNode, literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import { describe, expect, it } from 'vitest';

import { placesOf } from './places.js';
import { OWL_CLASS, PLAN, PLANNING, RDF_FIRST, RDF_REST, RDF_TYPE } from './vocabulary.js';

const one = namedNode('https://example.org/oce/planning/one');
const two = namedNode('https://example.org/oce/planning/two');
const criterion = namedNode('https://example.org/oce/planning/c1');
const theme = namedNode('https://example.org/oce/theme/soil');
const onlyCarried = namedNode('https://example.org/oce/theme/gone');
const part = blankNode('part');
const listOrder = blankNode('list-order');
const cell = blankNode('cell');
const lastCell = blankNode('last-cell');
const term = (name: string): ReturnType<typeof namedNode> => namedNode(`${PLAN}${name}`);

const graph = {
  stated: [],
  derived: [],
  words: new Map([
    [`${PLAN}hasProof`, 'proofs'],
    [`${PLAN}hasStage`, 'stages'],
    [`${PLAN}shows`, 'shows'],
    [`${PLAN}estimate`, 'estimate'],
  ]),
  quads: [
    quad(one, term('title'), literal('One')),
    quad(two, term('title'), literal('Two')),
    quad(theme, term('definition'), literal('What seeds grow in')),
    quad(one, term('hasTheme'), theme),
    quad(two, term('hasTheme'), theme),
    quad(two, term('hasTheme'), onlyCarried),
    quad(term('WorkPlan'), namedNode(RDF_TYPE), namedNode(OWL_CLASS)),
    quad(one, term('hasCriterion'), criterion),
    quad(criterion, term('hasProof'), part),
    quad(part, term('shows'), literal('it loads')),
    quad(one, term('estimate'), literal('a day')),
    quad(two, term('estimate'), literal('a day')),
    quad(two, term('hasStage'), cell),
    quad(cell, namedNode(RDF_REST), lastCell),
    quad(lastCell, namedNode(RDF_FIRST), literal('the last stage')),
  ],
  wholes: new Set([one.value, two.value]),
  onMain: [],
  origins: new Map([
    [one.value, { repository: 'alpha', path: 'one.md' }],
    [criterion.value, { repository: 'alpha', path: 'one.md' }],
    [part.value, { repository: 'alpha', path: 'one.md' }],
    [two.value, { repository: 'beta', path: 'two.md' }],
    [listOrder.value, { repository: 'beta', path: 'two.md' }],
    [cell.value, { repository: 'beta', path: 'two.md' }],
    [lastCell.value, { repository: 'beta', path: 'two.md' }],
  ]),
};

describe('placesOf', () => {
  it.each([
    [
      'a text in a nameless part',
      literal('it loads'),
      [{ place: 'alpha/one.md', title: 'One', heldBy: 'shows' }],
    ],
    [
      'a text in a list, by the field that has the list, as its writer types it',
      literal('the last stage'),
      [{ place: 'beta/two.md', title: 'Two', heldBy: 'stages' }],
    ],
    [
      'a text that two plans hold, in both',
      literal('a day'),
      [
        { place: 'alpha/one.md', title: 'One', heldBy: 'estimate' },
        { place: 'beta/two.md', title: 'Two', heldBy: 'estimate' },
      ],
    ],
    ['a text that no plan holds', literal('gone'), [{ place: 'in no plan (gone)' }]],
    [
      'a nameless part, by the field and the part with an address that hold it',
      part,
      [{ place: 'alpha/one.md', part: 'c1', title: 'One', heldBy: 'proofs' }],
    ],
    [
      'a nameless thing that nothing holds, by the file that it stands in',
      listOrder,
      [{ place: 'beta/two.md', title: 'Two' }],
    ],
    ['a class, in all plans', term('WorkPlan'), [{ place: 'all plans' }]],
    ['the run as a whole, in all plans', namedNode(PLANNING), [{ place: 'all plans' }]],
    [
      'a theme that the ontology describes, in no plan, though two plans carry it',
      theme,
      [{ place: `in no plan (${theme.value})`, inWords: 'in no plan (soil)' }],
    ],
    [
      'a theme that nothing describes, by the plan that carries it',
      onlyCarried,
      [{ place: 'beta/two.md', title: 'Two' }],
    ],
    [
      'a part with an address, by its file, its title and its id',
      criterion,
      [{ place: 'alpha/one.md', part: 'c1', title: 'One' }],
    ],
    ['a plan, by its file and its title', one, [{ place: 'alpha/one.md', title: 'One' }]],
    [
      'a nameless part of no plan, with no label',
      blankNode('b7'),
      [{ place: 'in no plan (a part with no name)' }],
    ],
  ])('finds %s', (_, subject, places) => {
    expect(placesOf(subject, graph)).toStrictEqual(places);
  });
});
