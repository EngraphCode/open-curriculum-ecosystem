/** Proves what page a plan in Turtle is given back as, and what is refused because no page could say it. */

import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { pageTermsOf } from './page-terms.js';
import { readTurtle } from './read-turtle.js';
import { pageAsRead, pageFromTurtle, typesFromTurtle } from './turtle-page.js';
import { PLAN } from './vocabulary.js';

const PREFIXES = `
@prefix : <https://example.org/oce/planning/> .
@prefix p: <${PLAN}> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix v: <https://example.org/oce/planning/version/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
`;

const ADDRESS = '@id';
const CONTEXT = JSON.stringify({
  '@context': {
    id: '@id',
    type: '@type',
    Vision: `${PLAN}Vision`,
    WorkPlan: `${PLAN}WorkPlan`,
    DecisionRecord: `${PLAN}DecisionRecord`,
    title: `${PLAN}title`,
    version: {
      '@id': `${PLAN}hasVersion`,
      '@type': ADDRESS,
      '@context': { '@base': 'https://example.org/oce/planning/version/' },
    },
    repository: { '@id': `${PLAN}visionOf` },
    place: `${PLAN}place`,
    state: {
      '@id': `${PLAN}state`,
      '@type': '@vocab',
      '@context': { open: `${PLAN}open`, 'not begun': `${PLAN}notBegun` },
    },
    agreed: {
      '@id': `${PLAN}hasAgreement`,
      '@context': {
        at: { '@id': `${PLAN}agreedAt`, '@type': 'http://www.w3.org/2001/XMLSchema#dateTime' },
        version: {
          '@id': `${PLAN}agreesTo`,
          '@type': ADDRESS,
          '@context': { '@base': 'https://example.org/oce/planning/version/' },
        },
      },
    },
    criteria: { '@id': `${PLAN}hasCriterion`, '@context': { text: `${PLAN}text` } },
    limit: { '@id': `${PLAN}toCriterion`, '@type': ADDRESS },
    near: { '@id': `${PLAN}near`, '@context': { text: `${PLAN}text` } },
    stages: { '@id': `${PLAN}hasStage`, '@context': { place: `${PLAN}place` } },
    writes: `${PLAN}writes`,
    left_empty: `${PLAN}leftEmpty`,
    page_heading: `${PLAN}pageHeading`,
    page_summary: `${PLAN}summary`,
    lines: `${PLAN}lineCount`,
    file_path: `${PLAN}filePath`,
    Why: `${PLAN}why`,
    Job: `${PLAN}job`,
  },
});

const TERMS = `${PREFIXES}
p:Vision rdfs:subClassOf p:Plan .
p:WorkPlan rdfs:subClassOf p:Plan .
p:hasVersion rdfs:subPropertyOf p:holds .
p:visionOf rdfs:subPropertyOf p:holds .
p:hasAgreement rdfs:subPropertyOf p:holds .
p:hasCriterion rdfs:subPropertyOf p:holds ; p:onlyInPlans true .
p:hasStage rdfs:subPropertyOf p:holds .
p:why rdfs:subPropertyOf p:section ; rdfs:label "Why"@en .
p:job rdfs:subPropertyOf p:section ; rdfs:label "Job"@en .
`;

const terms = pageTermsOf(unwrap(readTurtle([{ path: 'terms.ttl', text: TERMS }])), CONTEXT);

const read = (turtle: string) =>
  pageFromTurtle({ path: 'a.ttl', text: `${PREFIXES}${turtle}` }, terms, 'alpha/a.ttl');

/** The page of a work plan that has these statements too. */
const pageWith = (statements: string, others = ''): string | undefined =>
  unwrap(read(`:one a p:WorkPlan ; p:title "One" ; ${statements} . ${others}`))?.text;

/** What a file with this Turtle tells in a folder that is left out. */
const typesIn = (turtle: string) =>
  typesFromTurtle({ path: 'a.ttl', text: `${PREFIXES}${turtle}` }, terms, 'alpha/a.ttl');

/** The message by which a file with this Turtle is refused. */
const refusalOf = (turtle: string): string => {
  const result = read(turtle);
  return result.ok ? '' : result.error.message;
};

describe('a plan in Turtle', () => {
  it('is given as its page: each field once, each part in what holds it, and the prose as it stands', () => {
    const turtle = `
:one p:job "1. Look.\\n2. **Mend** it." ;
  p:why "Because: it is so." ;
  p:summary "It is mended." ;
  p:hasCriterion :two, :three ;
  p:place 2 ;
  p:state p:notBegun ;
  p:hasVersion v:nine ;
  p:title "Mend the lamp" ;
  a p:WorkPlan .
:two p:text "The lamp: it's lit" .
:three p:text "2" .
`;

    expect(read(turtle)).toStrictEqual({
      ok: true,
      value: {
        path: 'a.ttl',
        text: `---
id: one
type: WorkPlan
title: Mend the lamp
version: nine
place: 2
state: not begun
criteria:
- id: two
  text: "The lamp: it's lit"
- id: three
  text: '2'
---

# Mend the lamp

It is mended.

## Why

Because: it is so.

## Job

1. Look.
2. **Mend** it.
`,
        setAside: [],
        gains: [],
      },
    });
  });

  it('has the same page whatever the order and the layout of its statements', () => {
    const one = `:one a p:WorkPlan ; p:title "One" ; p:place 1 ; p:hasCriterion :two . :two p:text "So" .`;
    const other = `:two p:text "So" . :one p:hasCriterion :two . :one p:place 1 . :one p:title "One" . :one a p:WorkPlan .`;

    expect(read(one)).toStrictEqual(read(other));
  });

  it('gives a part that stands alone without the marks of a list, and a repository as an address', () => {
    const page = unwrap(
      read(`:one a p:Vision ; p:visionOf :shop ; p:hasAgreement :yes .
:yes p:agreedAt "2026-01-01T09:00:00Z"^^xsd:dateTime .`),
    );

    expect(page?.text).toContain(
      'type: Vision\nrepository:\n  id: shop\nagreed:\n  id: yes\n  at: 2026-01-01T09:00:00Z\n',
    );
  });

  it('has each comment of the file as one in the front matter', () => {
    const page = pageWith('p:writes "a # b" # Agreed on Monday.\n  # And: again.\n');

    expect(page).toMatch(/^---\n# Agreed on Monday\.\n# And: again\.\nid: one\n/u);
    expect(page).toContain("\nwrites: 'a # b'\n");
  });

  it('gives a field that is left empty as an empty list', () => {
    expect(pageWith('p:leftEmpty "writes"')).toContain('\nwrites: []\n');
  });

  it('gives a link to a part of its own as an address, and the part once, where it is held', () => {
    const page = pageWith('p:hasCriterion :two ; p:toCriterion :two', ':two p:text "So" .');

    expect(page).toContain('criteria:\n  id: two\n  text: So\n');
    expect(page).toContain('\nlimit: two\n');
  });

  it.each([String.raw`Mend\n the lamp`, String.raw`Mend the lamp\n`, String.raw`Mend\rthe lamp`])(
    'is refused with the title "%s", which is more than one line',
    async (title) => {
      const text = `${PREFIXES}:one a p:WorkPlan ; p:title "${title}" .`;
      const result = await pageAsRead({ path: 'a.ttl', text }, terms, 'alpha/a.ttl');

      expect(result).toMatchObject({ ok: false, error: { name: 'bad-plan' } });
      expect(!result.ok && result.error.message).toContain('is to be one line');
    },
  );

  it.each([
    ['a field that the program works out', 'p:lineCount 7', 'lines: 7'],
    ['the heading of the page', 'p:pageHeading "Two"', 'page_heading: Two'],
    ['a term with no word', 'p:colour "red"', 'colour: red'],
    ['a term with no word, twice', 'p:colour "red", "blue"', 'colour:\n- red\n- blue'],
    ['a value with no word', 'p:state p:dim', 'state: dim'],
    ['a value whose name is a word', 'p:state p:Why', `state: ${PLAN}Why`],
    [
      'a term whose name is a word',
      'rdfs:title "b"',
      'http://www.w3.org/2000/01/rdf-schema#title: b',
    ],
    ['a term whose name is the key of the id', 'p:id "b"', `${PLAN}id: b`],
    ['a level with no word', 'a p:Dream', 'type:\n- WorkPlan\n- Dream'],
  ])('gives %s as a page has it, for the loader to judge', (_, statements, field) => {
    expect(pageWith(statements)).toContain(`\n${field}\n`);
  });

  it('gives a part under a term with no word by its id, and does not call it held by nothing', () => {
    const others = ':two p:text "So" ; p:hasStage :three . :three p:place 1 .';

    expect(pageWith('p:hasGoal :two', others)).toContain('/two\n');
  });

  it('gives a plan of a level with no word its page, with the name of the level', () => {
    expect(
      unwrap(read(':one a p:Dream ; p:hasCriterion :two . :two p:text "So" .'))?.text,
    ).toContain('\ntype: Dream\n');
  });

  it.each(['true', 'false'])('gives %s as a page types it', (value) => {
    expect(pageWith(`p:writes ${value}`)).toContain(`\nwrites: ${value}\n`);
  });

  it.each([
    ['a node that no plan holds', 'p:place 1', ':two p:text "So" .', '/two> is held by no plan'],
    ['a part with no address', 'p:hasCriterion [ p:text "So" ]', '', 'a part with no address'],
    ['a part in two places', 'p:hasCriterion :two ; p:hasAgreement :two', '', 'two places'],
    ['a part that holds itself', 'p:hasCriterion :one', '', 'two places'],
    ['an address that is no term where a word stands', 'p:state :two', '', '`state` of <'],
    [
      'a time of another type',
      'p:hasAgreement :yes',
      ':yes p:agreedAt "2026-01-01T09:00:00Z" .',
      '`at` of <',
    ],
    ['true as 1', 'p:writes "1"^^xsd:boolean', '', '`writes` of <'],
    ['a part under what holds none', 'p:near :two', ':two p:text "So" .', '`near` of <'],
    ['a text where a part stands', 'p:hasCriterion "So"', '', '`criteria` of <'],
    ['a text where an address stands', 'p:toCriterion "two"', '', '`limit` of <'],
    ['an address where a text stands', 'p:writes :two', '', '`writes` of <'],
    ['a text in a language', 'p:writes "a"@en', '', '`writes` of <'],
    ['a value of another type', 'p:place "2"^^xsd:decimal', '', '`place` of <'],
    ['a number that a page would round', 'p:place 9007199254740993', '', '`place` of <'],
    ['two texts for one section', 'p:why "So", "Not so"', '', '#why> is to be one text'],
    ['a field left empty that has a value', 'p:writes "a" ; p:leftEmpty "writes"', '', '"writes"'],
    ['a part at another address', 'p:visionOf <https://example.org/shop>', '', 'is no address of'],
    ['a second plan', 'p:place 1', ':two a p:Vision .', 'It holds 2 plans'],
  ])('is refused by its file with %s, and nothing is dropped', (_, statements, others, why) => {
    const plan = `:one a p:WorkPlan ; p:title "One" ; ${statements} . ${others}`;

    expect(read(plan)).toMatchObject({ ok: false, error: { name: 'bad-plan' } });
    expect(refusalOf(plan)).toMatch(/^alpha\/a\.ttl: /u);
    expect(refusalOf(plan)).toContain(why);
  });

  it('is told with every fault that it has', () => {
    expect(refusalOf(':one a p:WorkPlan ; p:place 1.5 ; p:writes "a"@en .')).toMatch(
      /`place`.*`writes`/u,
    );
  });

  it('is refused where it does not say of which level it is', () => {
    expect(refusalOf(':one p:hasCriterion :two . :two p:text "So" .')).toContain(
      'Say of the plan of which level it is',
    );
  });

  it('is refused so beside a record too, which has a field of a plan with no fault', () => {
    const record =
      ':two a p:DecisionRecord ; p:hasCriterion :three . :three p:hasCriterion :four .';

    expect(refusalOf(record)).toBe('');
    expect(refusalOf(`${record} :one p:hasCriterion :five .`)).toContain('of which level it is');
  });

  it('is refused where it is no Turtle', () => {
    expect(read(':one a')).toMatchObject({ ok: false, error: { name: 'bad-turtle' } });
  });
});

describe('a file of Turtle that speaks of no plan', () => {
  it('has no page', () => {
    expect(read(':one rdfs:label "One" .')).toStrictEqual({ ok: true, value: undefined });
  });
});

/** Three parts, each with what is said of its place. */
const parts = (...places: readonly string[]): string =>
  places.map((place, index) => `:part-${String(index)} p:text "So" ${place} .`).join('\n');
/** A plan that holds them, by this relationship. */
const listOf = (held: string, ...places: readonly string[]): string =>
  `:one a p:WorkPlan ; p:title "One" ; ${held} :part-0, :part-1, :part-2 . ${parts(...places)}`;
/** The number of each part, in the order of the page. */
const idsIn = (text = ''): readonly string[] =>
  [...text.matchAll(/id: part-(\d)/gu)].map(([, id = '']) => id);

describe('the parts of a list in Turtle', () => {
  it('stand in the order of their places, which the page does not give', () => {
    const page = unwrap(
      read(listOf('p:hasCriterion', '; p:place 3', '; p:place 1', '; p:place 2')),
    );

    expect(idsIn(page?.text)).toStrictEqual(['1', '2', '0']);
    expect(page?.text).not.toContain('place:');
  });

  it('keep their place on the page where it has one', () => {
    const page = unwrap(read(listOf('p:hasStage', '; p:place 3', '; p:place 1', '; p:place 2')));

    expect(idsIn(page?.text)).toStrictEqual(['1', '2', '0']);
    expect(page?.text.match(/place: \d/gu)).toStrictEqual(['place: 1', 'place: 2', 'place: 3']);
  });

  it('stand as in the file where none has a place', () => {
    expect(idsIn(unwrap(read(listOf('p:hasCriterion', '', '', '')))?.text)).toStrictEqual([
      '0',
      '1',
      '2',
    ]);
  });

  it.each([
    ['one has none', '; p:place 1', '; p:place 2', ''],
    ['one is doubled', '; p:place 1', '; p:place 2', '; p:place 2'],
    ['one is left out', '; p:place 1', '; p:place 2', '; p:place 4'],
    ['one is below 1', '; p:place 0', '; p:place 1', '; p:place 2'],
    ['one is a text', '; p:place 1', '; p:place 2', '; p:place "3"'],
    ['one part has two', '; p:place 1', '; p:place 2', '; p:place 3, 4'],
  ])('are refused where %s', (_, ...places) => {
    expect(refusalOf(listOf('p:hasCriterion', ...places))).toContain('have no one order');
  });
});

describe('a file of Turtle in a folder that is left out', () => {
  it('tells of which levels its plans are, and is not judged', () => {
    expect(typesIn(':one a p:Vision ; p:colour "red" . :two a p:WorkPlan .')).toStrictEqual({
      ok: true,
      value: { path: 'a.ttl', text: '---\ntype:\n  - Vision\n  - WorkPlan\n---\n' },
    });
  });

  it('tells nothing where it holds none', () => {
    expect(typesIn(':one rdfs:label "One" .')).toStrictEqual({ ok: true, value: undefined });
  });

  it('is refused by its path where it is no Turtle, since it may hold a plan', () => {
    const result = typesIn(':one a');

    expect(result).toMatchObject({ ok: false, error: { name: 'bad-turtle' } });
    expect(!result.ok && result.error.message).toMatch(/^alpha\/a\.ttl: /u);
  });
});
