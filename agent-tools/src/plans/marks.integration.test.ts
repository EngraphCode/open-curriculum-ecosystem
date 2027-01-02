/** Proves, over plans in memory, what changes the mark of a plan and of a part, and what does not. */

import { loadFrontMatter, type PlanText } from '@oaknational/graph-ingest/front-matter';
import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { buildGraph, readOntology, type PlanningOntology } from './build-graph.js';
import { inOrder } from './in-order.js';
import { NO_LISTS } from './list-facts.js';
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
const REQUEST_LINK = '01900000-0000-7000-8000-000000000009';
const PAUSE = '01900000-0000-7000-8000-00000000000a';

/** The fields of the samples, and those that the marks treat in a way of their own. */
const FIELDS = JSON.stringify({
  JobCard: `${PLAN}JobCard`,
  state: { '@id': `${PLAN}state`, '@type': '@vocab' },
  agreed: { '@id': `${PLAN}hasAgreement`, '@context': { at: `${PLAN}at` } },
  restores: { '@id': `${PLAN}restores`, '@context': { of: `${PLAN}toCriterion` } },
  requests: { '@id': `${PLAN}answersRequest`, '@context': { request: `${PLAN}toRequest` } },
  paused: { '@id': `${PLAN}hasPause`, '@context': { on: `${PLAN}on` } },
  place: `${PLAN}place`,
  at_commit: `${PLAN}atCommit`,
  checkpoints: { '@id': `${PLAN}hasCheckpoint`, '@context': { when: `${PLAN}when` } },
  stages: { '@id': `${PLAN}hasStage` },
  writes: `${PLAN}writes`,
  themes: {
    '@id': `${PLAN}hasTheme`,
    '@type': '@id',
    '@context': { '@base': 'https://example.org/theme/' },
  },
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
plan:answersRequest rdfs:subPropertyOf plan:holds .
plan:hasPause rdfs:subPropertyOf plan:holds .
plan:hasCheckpoint rdfs:subPropertyOf plan:holds .
plan:hasStage rdfs:subPropertyOf plan:holds .
plan:whoGains rdfs:label "Who gains"@en ; rdfs:subPropertyOf plan:section .
plan:gainNotRead a owl:DatatypeProperty .
plan:state plan:outsideAgreement true .
plan:answersRequest plan:outsideAgreement true .
plan:hasPause plan:outsideAgreement true .
plan:atCommit plan:outsideAgreement true .
plan:Mark a owl:Class .
plan:markOf a owl:ObjectProperty .
plan:textMark a owl:DatatypeProperty .
plan:agreementMark a owl:DatatypeProperty .
plan:outlineMark a owl:DatatypeProperty .
`;

const CONTEXT = ontologyFiles.context.text
  .replace('"@context":{', `"@context":{${FIELDS},`)
  .replace(`"version":"${PLAN}hasVersion"`, `"version":{"@id":"${PLAN}hasVersion","@type":"@id"}`);

const ontologyFrom = (context: string, terms: string): PlanningOntology =>
  unwrap(
    readOntology({
      ...ontologyFiles,
      context: { path: 'context.jsonld', text: context },
      terms: [...ontologyFiles.terms, { path: 'marks.ttl', text: terms }],
    }),
  );

const ontology = ontologyFrom(CONTEXT, TERMS);

const PLAN_TEXT = `---
id: ${WORK_PLAN}
version: one
type: WorkPlan
title: Write the terms
state: open
writes: alpha/two words.md
themes:
  - lending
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
const marksIn = (...plans: readonly PlanText[]): Promise<ReadonlyMap<string, Marks>> =>
  marksBy(ontology, plans);

/** The marks of some plans that are read by an ontology. */
async function marksBy(
  { context, headings, markTerms }: PlanningOntology,
  plans: readonly PlanText[],
): Promise<ReadonlyMap<string, Marks>> {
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
      await buildGraph(
        { repositories: ['alpha'], plans, records: [], main: [], lists: NO_LISTS },
        ontology,
        NO_PLACES,
      ),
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

  it('changes the mark of an agreement and that of the text of its plan, and not that of what is agreed', async () => {
    expect(await markedAnew('this morning', 'this evening')).toStrictEqual(
      [WORK_PLAN, AGREEMENT].toSorted(inOrder),
    );
    expect((await markOf(changed('this morning', 'this evening')))?.agreement).toBe(
      (await markOf(PLAN_TEXT))?.agreement,
    );
  });
});

describe('what the marks of a plan leave out', () => {
  it.each([
    ['its version', 'version: one', 'version: two'],
    ['its id', `id: ${WORK_PLAN}`, `id: ${DELIVERY_PLAN}`],
  ])('is, for each of them, %s', async (_what, from, to) => {
    const after = await marksIn(inAlpha(changed(from, to)));

    expect(after.get(PLAN_BASE + WORK_PLAN) ?? after.get(PLAN_BASE + DELIVERY_PLAN)).toStrictEqual(
      await markOf(PLAN_TEXT),
    );
  });

  it.each([
    ['its state', 'state: open', 'state: done'],
    ['the agreement to it', `agreed:\n  - id: ${AGREEMENT}\n    at: this morning\n`, ''],
    [
      'a request that it answers',
      'state: open',
      `state: open\nrequests:\n  - id: ${REQUEST_LINK}\n    request: a list`,
    ],
    [
      'the pause of its work',
      'state: open',
      `state: open\npaused:\n  - id: ${PAUSE}\n    on: this day`,
    ],
  ])('is %s too, for an agreement alone', async (_what, from, to) => {
    const [before, after] = [await markOf(PLAN_TEXT), await markOf(changed(from, to))];

    expect(after?.agreement).toStrictEqual(before?.agreement);
    expect(after?.outline).toStrictEqual(before?.outline);
    expect(after?.text).not.toBe(before?.text);
  });

  it('is the state of a job card in every way, since its id is made from its text', async () => {
    const card = changed('type: WorkPlan', 'type: JobCard');

    expect(await markOf(card.replace('state: open', 'state: done'))).toStrictEqual(
      await markOf(card),
    );
  });

  it('stays that of a job card when a request is found later that it answers', async () => {
    const card = changed('type: WorkPlan', 'type: JobCard');
    const more = `state: open\nrequests:\n  - id: ${REQUEST_LINK}\n    request: a list`;

    expect(await markOf(card.replace('state: open', more))).toStrictEqual(await markOf(card));
  });

  it.each([
    ['its title', 'title: Write the terms', 'title: Write them'],
    ['its level', 'type: WorkPlan', 'type: DeliveryPlan'],
    ['the address of a theme that ends alike', '- lending', '- https://example.org/other/lending'],
    ['the id of a part', OTHER_CRITERION, '01900000-0000-7000-8000-000000000008'],
    ['a second space in a path', 'two words.md', 'two  words.md'],
    ['a text of the page', 'Each reader', 'Each writer'],
    ['the text above the first section', 'written down', 'drawn'],
    ['a field that a comment swallows', 'writes:', '# writes:'],
  ])('is not %s', async (_what, from, to) => {
    const [before, after] = [await markOf(PLAN_TEXT), await markOf(changed(from, to))];

    expect(after?.text).not.toBe(before?.text);
    expect(after?.agreement).not.toBe(before?.agreement);
  });
});

/** The plan with a page whose title and whose one section, `Who gains`, are given. */
const withPage = (section: string, title = '# Write the terms'): string =>
  PLAN_TEXT.slice(0, PLAN_TEXT.indexOf('# Write the terms')).concat(
    `${title}\n\n## Who gains\n\n${section}\n`,
  );

/** Whether two texts have one mark, and an agreement to the one holds for the other. */
async function areAlike(one: string, other: string): Promise<boolean> {
  const [a, b] = [await markOf(one), await markOf(other)];
  expect(a).toBeDefined();
  expect(b).toBeDefined();
  expect(a?.text === b?.text).toBe(a?.agreement === b?.agreement);
  return a?.text === b?.text;
}

describe('the marks of two pages that a person reads differently', () => {
  it.each([
    [
      'an exception that a blank line hides',
      'We lend to all.\n[Except]: strangers',
      'We lend to all.\n\n[Except]: strangers',
    ],
    ['an item that goes under another', '- a\n- b', '- a\n  - b'],
    [
      'a heading split into a heading and a text',
      '### Never lend tools',
      '### Never\n\nlend tools',
    ],
    ['the level of a heading', '### a', '#### a'],
    ['the address of a link', '[a](https://a.test)', '[a](https://b.test)'],
    ['the title of a link', '[a](b "c")', '[a](b "d")'],
    ['where a link by name leads', '[a][b]\n\n[b]: c', '[a][b]\n\n[b]: d'],
    ['a text that is struck out', 'We lend.', '~~We lend.~~'],
    ['what is stressed', '*We* lend.', 'We *lend.*'],
    ['stress and strong stress', '*a*', '**a**'],
    ['code and text', '`a`', 'a'],
    ['the spaces in code', '`a  b`', '`a b`'],
    ['the language of a block of code', '```sh\na\n```', '```ts\na\n```'],
    ['the lines of a block of code', '```\na\nb\n```', '```\na b\n```'],
    ['the indent in a block of code', '```\na:\n  b\n```', '```\na:\nb\n```'],
    ['the column of a cell', '| a | b |\n| - | - |\n| c | |', '| a | b |\n| - | - |\n| | c |'],
    ['a table and its text', '| a |\n| - |', '\\| a | | - |'],
    ['the number that a list starts from', '1. a\n2. b', '2. a\n3. b'],
    ['a list with numbers and one without', '1. a', '- a'],
    ['two paragraphs and one', 'a\n\nb', 'a\nb'],
    ['a quotation and a text', '> a', 'a'],
    ['a second paragraph in a quotation and after it', '> a\n>\n> b', '> a\n\nb'],
    ['a line that is broken by hand', 'a\\\nb', 'a\nb'],
    ['a line across the page', 'a\n\n***\n\nb', 'a\n\nb'],
    ['a mark that is typed as text', String.raw`\*a\*`, '*a*'],
    ['a box that is ticked', '- [ ] a', '- [x] a'],
    ['a picture', '![a](b.png)', '![a](c.png)'],
    ['a picture alone, and nothing', '![a](b.png)', ''],
    ['how a column stands', '| a |\n| :- |', '| a |\n| -: |'],
    ['a text after a list, and in its last item', '- a\n\nb', '- a\n\n  b'],
    ['a comment, and one that is code', '`<!-- c -->` a', '<!-- c --> a'],
    ['a list in a quotation, and a quotation in a list', '> - a', '- > a'],
    ['two lists of numbers that both start at one', '1. a\n\n<!-- c -->\n\n1. b', '1. a\n2. b'],
  ])('are two: %s', async (_what, one, other) => {
    expect(await areAlike(withPage(one), withPage(other))).toBe(false);
  });

  it.each([
    ['struck out', '# T', '# ~~T~~'],
    ['a link to another place', '# [T](a.md)', '# [T](b.md)'],
    ['below a text', '# T\n\na', 'a\n\n# T'],
    ['with a text under it, which is a picture alone', '# T', '# T\n\n![a](b.png)'],
    ['below a text, and another title there', 'a\n\n# T', 'a\n\n# U'],
  ])('are two where the title is %s', async (_what, one, other) => {
    expect(await areAlike(withPage('a', one), withPage('a', other))).toBe(false);
  });

  it('are two where the name of a section is struck out', async () => {
    expect(await areAlike(PLAN_TEXT, changed('## Who gains', '## ~~Who gains~~'))).toBe(false);
  });

  it('are two where two sections exchange their texts', async () => {
    const other = PLAN_TEXT.replace('They agree.', '- Each reader.').replace(
      /- Each reader\.\n$/u,
      'They agree.\n',
    );

    expect(await areAlike(PLAN_TEXT, other)).toBe(false);
  });
});

describe('the marks of two pages that a person reads alike', () => {
  it('are one where the sections change places, since each stands under its own heading', async () => {
    const intent = '## Intent\n\nThey agree.\n';
    const gains = '## Who gains\n\n- Each reader.\n';

    expect(await areAlike(PLAN_TEXT, changed(`${intent}\n${gains}`, `${gains}\n${intent}`))).toBe(
      true,
    );
  });

  it.each([
    ['white space', 'a  b', ' a b  '],
    ['a line that is wrapped', 'a b', 'a\nb'],
    ['the sign before the items of a list', '- a\n- b', '* a\n* b'],
    ['blank lines between items', '- a\n- b', '- a\n\n- b'],
    ['the numbers of a list, which Markdown counts itself', '1. a\n2. b', '1. a\n1. b'],
    ['a comment on a line of its own', 'a\n\nb', 'a\n\n<!-- c -->\n\nb'],
    ['a comment in a line', 'a b', 'a <!-- c --> b'],
    ['a comment that opens a line', 'a', '<!-- c --> a'],
    ['a comment that ends a line', '*a*', '*a* <!-- c -->'],
    ['a comment between two items', '- a\n- b', '- a\n\n<!-- c -->\n\n- b'],
    ['a comment between two numbers', '1. a\n2. b', '1. a\n\n<!-- c -->\n\n2. b'],
    ['a comment alone, and nothing', '<!-- c -->', ''],
    ['the sign of stress', '*a* **b**', '_a_ __b__'],
    ['how a table is laid out', '| a | b |\n| - | - |\n| c | d |', 'a|b\n---|---\nc | d'],
    ['an address by name', '[a](b)', '[a][c]\n\n[c]: b'],
    ['how a block of code is fenced', '```\na\n```', '~~~\na\n~~~'],
    ['a letter typed as a code', 'a & b', 'a &amp; b'],
    ['how a line is broken by hand', 'a\\\nb', 'a  \nb'],
    ['a comment in the cell of a table', '| a |\n| - |', '| a <!-- c --> |\n| - |'],
    ['a comment in a lower heading', '### a', '### a <!-- c --> ###'],
    ['an address that nothing leads to', 'a', 'a\n\n[b]: c'],
  ])('are one: %s', async (_what, one, other) => {
    expect(await areAlike(withPage(one), withPage(other))).toBe(true);
  });
});

/** Change every place of a text in another, which has at least one. */
function everywhere(text: string, from: string, to: string): string {
  expect(text).toContain(from);
  return text.replaceAll(from, () => to);
}

describe('the marks when the ontology changes, and the plan says the same', () => {
  const WAYS = 'https://example.org/ways#';

  it.each([
    ['a field', 'writes'],
    ['a field that holds parts', 'hasProof'],
    ['a section', 'whoGains'],
    ['a listed value', 'test'],
  ])('are the same where %s has another address', async (_what, name) => {
    const moved = ontologyFrom(
      everywhere(CONTEXT, `"${PLAN}${name}"`, `"${WAYS}${name}"`),
      TERMS.replaceAll(`plan:${name} `, `<${WAYS}${name}> `),
    );

    expect(await marksBy(moved, [inAlpha(PLAN_TEXT)])).toStrictEqual(
      await marksIn(inAlpha(PLAN_TEXT)),
    );
  });

  it('are the same where the themes have another address', async () => {
    const moved = ontologyFrom(
      everywhere(CONTEXT, 'https://example.org/theme/', 'https://example.org/elsewhere/'),
      TERMS,
    );

    expect(await marksBy(moved, [inAlpha(PLAN_TEXT)])).toStrictEqual(
      await marksIn(inAlpha(PLAN_TEXT)),
    );
  });

  it.each([
    ['a field, as it is typed', 'writes:', 'touches:', '"writes":', '"touches":'],
    ['a listed value, as it is typed', 'kind: test', 'kind: trial', '"test":', '"trial":'],
    ['a level, as it is typed', 'type: WorkPlan', 'type: Job', '"WorkPlan":', '"Job":'],
    ['a heading', '## Who gains', '## Who benefits', '"Who gains"', '"Who benefits"'],
  ])('are others where a name changes in both: %s', async (_what, from, to, word, other) => {
    const renamed = ontologyFrom(everywhere(CONTEXT, word, other), TERMS.replaceAll(word, other));
    const after = await marksBy(renamed, [inAlpha(changed(from, to))]);
    const [before, now] = [await markOf(PLAN_TEXT), after.get(PLAN_BASE + WORK_PLAN)];

    expect(now?.text).not.toBe(before?.text);
    expect(now?.agreement).not.toBe(before?.agreement);
  });

  it.each([
    ['a field', `"writes":"${PLAN}writes"`, `"writes":"${PLAN}reads"`],
    ['a listed value', `"test":"${PLAN}test"`, `"test":"${PLAN}trial"`],
  ])('are others where the word for %s is given to another term', async (_what, from, to) => {
    const pointed = ontologyFrom(everywhere(CONTEXT, from, to), TERMS);
    const after = (await marksBy(pointed, [inAlpha(PLAN_TEXT)])).get(PLAN_BASE + WORK_PLAN);

    expect(after?.agreement).not.toBe((await markOf(PLAN_TEXT))?.agreement);
  });
});

describe('the mark of an outline', () => {
  const outline = `---
id: ${WORK_PLAN}
type: DeliveryPlan
title: The terms
state: named
restores:
  - id: ${LINK}
    of: a list
criteria:
  - id: ${CRITERION}
    text: They load
---

# The terms

One list of them.

## Intent

They agree. ![The list](list.png)
`;
  const writtenOut = outline.replace(
    'state: named',
    `state: written\ncheckpoints:\n  - id: ${PROOF}\n    when: midpoint\nstages:\n  - id: ${OTHER_CRITERION}\n    place: 7`,
  );

  it('stays when the outline that was agreed to is written out, and nothing in it changes', async () => {
    const agreed = (await markOf(outline))?.agreement;

    expect((await markOf(writtenOut))?.outline).toBe(agreed);
  });

  it.each([
    ['its intent', 'They agree.', 'They differ.'],
    ['its parent', 'of: a list', 'of: a page'],
    ['its criterion', 'They load', 'They are read'],
    ['its summary', 'One list of them.', 'Two lists of them.'],
    ['a picture on its page', 'list.png', 'other.png'],
    ['who gains by it', 'They agree.', 'They agree.\n\n## Who gains\n\n- Each reader.\n\n'],
  ])('is another when %s changes', async (_what, from, to) => {
    const agreed = (await markOf(outline))?.agreement;

    expect((await markOf(changed(from, to, writtenOut)))?.outline).not.toBe(agreed);
  });

  it('does not let a plan that was agreed in full lose a part', async () => {
    const agreed = (await markOf(writtenOut))?.agreement;

    expect(
      (await markOf(changed('text: They load', 'text: They are there', writtenOut)))?.agreement,
    ).not.toBe(agreed);
  });
});
