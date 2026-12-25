/** Proves, over plans in memory, what changes the mark of a plan and of a part, and what does not. */

import { loadFrontMatter, type PlanText } from '@oaknational/graph-ingest/front-matter';
import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { buildGraph, readOntology } from './build-graph.js';
import { inOrder } from './in-order.js';
import { marksOf, type Marks } from './marks.js';
import {
  CRITERION,
  DELIVERY_PLAN,
  deliveryPlanText,
  NO_PLACES,
  ontologyFiles,
  WORK_PLAN,
} from './test-helpers/samples.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

const PROOF = '01900000-0000-7000-8000-000000000004';
const OTHER_CRITERION = '01900000-0000-7000-8000-000000000005';
const AGREEMENT = '01900000-0000-7000-8000-000000000006';
const LINK = '01900000-0000-7000-8000-000000000007';

/** The fields of the samples, and those that the marks treat in a way of their own. */
const FIELDS = JSON.stringify({
  state: { '@id': `${PLAN}state`, '@type': '@vocab' },
  agreed: { '@id': `${PLAN}hasAgreement`, '@context': { at: `${PLAN}agreedAt` } },
  restores: { '@id': `${PLAN}restores`, '@context': { of: `${PLAN}toCriterion` } },
  place: `${PLAN}place`,
  writes: `${PLAN}writes`,
  'Who gains': `${PLAN}whoGains`,
}).slice(1, -1);

const TERMS = `
@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix plan: <${PLAN}> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
plan:hasVersion rdfs:subPropertyOf plan:holds .
plan:hasProof rdfs:subPropertyOf plan:holds .
plan:hasAgreement rdfs:subPropertyOf plan:holds .
plan:restores rdfs:subPropertyOf plan:holds .
plan:whoGains rdfs:label "Who gains"@en ; rdfs:subPropertyOf plan:section .
plan:Mark a owl:Class .
plan:markOf a owl:ObjectProperty .
plan:textMark a owl:DatatypeProperty .
plan:agreementMark a owl:DatatypeProperty .
`;

const ontology = unwrap(
  readOntology({
    ...ontologyFiles,
    context: {
      path: 'context.jsonld',
      text: ontologyFiles.context.text
        .replace('"@context":{', `"@context":{${FIELDS},`)
        .replace(
          `"version":"${PLAN}version"`,
          `"version":{"@id":"${PLAN}hasVersion","@type":"@id"}`,
        ),
    },
    terms: [...ontologyFiles.terms, { path: 'marks.ttl', text: TERMS }],
  }),
);

const PLAN_TEXT = `---
id: ${WORK_PLAN}
version: one
type: WorkPlan
title: Write the terms
state: open
writes: alpha/two words.md
restores:
  - id: ${LINK}
    of: a list
criteria:
  - id: ${CRITERION}
    text: The terms load
    proofs:
      - id: ${PROOF}
        kind: test
  - id: ${OTHER_CRITERION}
    text: They are read
agreed:
  - id: ${AGREEMENT}
    at: this morning
---

# Write the terms

They are written down.

## Intent

They agree.

## Who gains

- Each reader.
`;

const inAlpha = (text: string, path = 'one.md'): PlanText => ({ repository: 'alpha', path, text });
const OTHER = inAlpha(deliveryPlanText, 'two.md');

/** The marks of some plans, as the loader alone gives them. */
async function marksIn(...plans: readonly PlanText[]): Promise<ReadonlyMap<string, Marks>> {
  const { context, headings, markTerms } = ontology;
  const loaded = unwrap(await loadFrontMatter(plans, { context, headings, base: PLAN_BASE }));
  return marksOf(loaded, markTerms);
}

/** Change what stands once in the plan. */
function changed(from: string, to: string, text = PLAN_TEXT): string {
  expect(text.split(from)).toHaveLength(2);
  return text.replace(from, () => to);
}

const markOf = async (text: string): Promise<Marks | undefined> =>
  (await marksIn(inAlpha(text))).get(PLAN_BASE + WORK_PLAN);

/** The id of each plan and part whose mark of its text is another after a change. */
async function markedAnew(from: string, to: string): Promise<readonly string[]> {
  const [before, after] = [
    await marksIn(inAlpha(PLAN_TEXT)),
    await marksIn(inAlpha(changed(from, to))),
  ];
  expect([...after.keys()]).toStrictEqual([...before.keys()]);
  return [...after]
    .filter(([address, { text }]) => text !== before.get(address)?.text)
    .map(([address]) => address.slice(PLAN_BASE.length))
    .toSorted(inOrder);
}

describe('the marks of a text that has not changed', () => {
  it('are the same in the graph of today, which holds the class of each part, as from the loader', async () => {
    const plans = [OTHER, inAlpha(PLAN_TEXT)];
    const { quads } = unwrap(
      await buildGraph({ repositories: ['alpha'], plans, records: [] }, ontology, NO_PLACES),
    );
    const said = (property: string): ReadonlyMap<string, string> =>
      new Map(
        quads
          .filter(({ predicate }) => predicate.value === PLAN + property)
          .map(({ subject, object }) => [subject.value, object.value]),
      );
    const texts = said('textMark');
    const inGraph = new Map(
      [...said('markOf')].map(([beside, address]) => [address, texts.get(beside)]),
    );
    const alone = await marksIn(inAlpha(PLAN_TEXT));

    expect(quads.some(({ object }) => object.value === `${PLAN}Criterion`)).toBe(true);
    expect([...alone.keys()].toSorted(inOrder)).toStrictEqual(
      [WORK_PLAN, CRITERION, PROOF, OTHER_CRITERION, AGREEMENT, LINK].map((id) => PLAN_BASE + id),
    );
    for (const [address, { text }] of alone) {
      expect(inGraph.get(address)).toBe(text);
    }
  });

  it('are the same in another file, beside other plans', async () => {
    const moved = await marksIn(OTHER, inAlpha(PLAN_TEXT, 'elsewhere/one.md'));

    for (const [address, marks] of await marksIn(inAlpha(PLAN_TEXT))) {
      expect(moved.get(address)).toStrictEqual(marks);
    }
  });

  it.each([
    [
      'the order of the fields',
      'title: Write the terms\nstate: open',
      'state: open\ntitle: Write the terms',
    ],
    ['the quotes round a value', 'type: WorkPlan', 'type: "WorkPlan"'],
    [
      'a line that a formatter breaks on the page',
      'They are written down.',
      'They are\nwritten  down.',
    ],
  ])('are the same whatever is %s', async (_what, from, to) => {
    expect(await markedAnew(from, to)).toStrictEqual([]);
  });
});

describe('a change to one part', () => {
  it.each([
    ['a criterion that holds a proof', 'The terms load', 'All terms load', CRITERION],
    ['a criterion beside it', 'They are read', 'They are seen', OTHER_CRITERION],
    ['a proof', 'kind: test', 'kind: reading', PROOF],
    ['a link', 'of: a list', 'of: a page', LINK],
  ])('changes its mark and that of its plan, and no other: %s', async (_what, from, to, part) => {
    expect(await markedAnew(from, to)).toStrictEqual([WORK_PLAN, part].toSorted(inOrder));
  });

  it('changes the mark of an agreement, and not that of the plan', async () => {
    expect(await markedAnew('this morning', 'this evening')).toStrictEqual([AGREEMENT]);
  });
});

describe('what the marks of a plan leave out', () => {
  it.each([
    ['its version', 'version: one', 'version: two'],
    ['its id', `id: ${WORK_PLAN}`, `id: ${DELIVERY_PLAN}`],
    ['the agreement to it', `agreed:\n  - id: ${AGREEMENT}\n    at: this morning\n`, ''],
  ])('is, for each of them, %s', async (_what, from, to) => {
    const after = await marksIn(inAlpha(changed(from, to)));

    expect(after.get(PLAN_BASE + WORK_PLAN) ?? after.get(PLAN_BASE + DELIVERY_PLAN)).toStrictEqual(
      await markOf(PLAN_TEXT),
    );
  });

  it('is its state too, for an agreement alone', async () => {
    const [before, after] = [
      await markOf(PLAN_TEXT),
      await markOf(changed('state: open', 'state: done')),
    ];

    expect(after?.agreement).toStrictEqual(before?.agreement);
    expect(after?.text).not.toBe(before?.text);
  });

  it.each([
    ['its title', 'title: Write the terms', 'title: Write them'],
    ['its level', 'type: WorkPlan', 'type: DeliveryPlan'],
    ['the id of a part', OTHER_CRITERION, '01900000-0000-7000-8000-000000000008'],
    ['a second space in a path', 'two words.md', 'two  words.md'],
    ['a text of the page', 'Each reader', 'Each writer'],
    ['the text above the first section', 'written down', 'drawn'],
    ['a field that a comment swallows', 'writes:', '# writes:'],
  ])('is not %s', async (_what, from, to) => {
    const [before, after] = [await markOf(PLAN_TEXT), await markOf(changed(from, to))];

    expect(after?.text).not.toBe(before?.text);
    expect(after?.agreement[0]).not.toBe(before?.agreement[0]);
  });
});

describe('the mark of an outline', () => {
  const outline = `---
id: ${WORK_PLAN}
type: DeliveryPlan
title: The terms
state: named
place: 1
restores:
  - id: ${LINK}
    of: a list
---

# The terms

## Intent

They agree.
`;
  const writtenOut = outline
    .replace('state: named', `state: written\ncriteria:\n  - id: ${CRITERION}\n    text: They load`)
    .replace('# The terms\n', '# The terms\n\nOne list of them.\n')
    .concat('\n## Who gains\n\n- Each reader.\n');

  it('stays when the outline that he agreed to is written out, and nothing in it changes', async () => {
    const agreed = (await markOf(outline))?.agreement[0];

    expect((await markOf(writtenOut))?.agreement).toContain(agreed);
  });

  it.each([
    ['its intent', 'They agree.', 'They differ.'],
    ['its place', 'place: 1', 'place: 2'],
    ['its parent', 'of: a list', 'of: a page'],
  ])('is another when %s changes', async (_what, from, to) => {
    const agreed = (await markOf(outline))?.agreement[0];

    expect((await markOf(changed(from, to, writtenOut)))?.agreement).not.toContain(agreed);
  });

  it('does not let a plan that was agreed in full lose a part', async () => {
    const agreed = (await markOf(writtenOut))?.agreement[0];

    expect(
      (await markOf(changed('text: They load', 'text: They are there', writtenOut)))?.agreement,
    ).not.toContain(agreed);
  });
});
