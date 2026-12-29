/** Proves what page a plan in Turtle is given back as, and what is refused because no page could say it. */

import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { pageTermsOf } from './page-terms.js';
import { readTurtle } from './read-turtle.js';
import { pageFromTurtle, typesFromTurtle } from './turtle-page.js';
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
      },
    },
    criteria: { '@id': `${PLAN}hasCriterion`, '@context': { text: `${PLAN}text` } },
    limit: { '@id': `${PLAN}toCriterion`, '@type': ADDRESS },
    near: { '@id': `${PLAN}near`, '@context': { text: `${PLAN}text` } },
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
const typesIn = (turtle: string): string | undefined =>
  typesFromTurtle({ path: 'a.ttl', text: `${PREFIXES}${turtle}` }, terms)?.text;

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

  it('gives a field that is left empty as an empty list', () => {
    expect(pageWith('p:leftEmpty "writes"')).toContain('\nwrites: []\n');
  });

  it('gives a link to a part of its own as an address, and the part once, where it is held', () => {
    const page = pageWith('p:hasCriterion :two ; p:toCriterion :two', ':two p:text "So" .');

    expect(page).toContain('criteria:\n  id: two\n  text: So\nlimit: two\n');
  });

  it('is read without what the program works out for itself', () => {
    const workedOut = `p:lineCount 7 ; p:filePath "b.md" ; p:pageHeading "Two" ; p:readFrom "beta" ; p:idBefore "x"`;
    const marks = '[] a p:MarkOfPart ; p:markOf :one ; p:textMark "0123456789abcde" .';

    expect(pageWith(`p:place 1 ; ${workedOut}`, marks)).toBe(pageWith('p:place 1'));
  });

  it.each([
    ['a node that no plan holds', 'p:place 1', ':two p:text "So" .', '/two> is held by no plan'],
    ['a part with no address', 'p:hasCriterion [ p:text "So" ]', '', 'a part with no address'],
    ['a part in two places', 'p:hasCriterion :two ; p:hasAgreement :two', '', 'two places'],
    ['a part that holds itself', 'p:hasCriterion :one', '', 'two places'],
    ['a term with no word', 'p:colour "red"', '', '#colour> has no word'],
    ['a level with no word', 'a p:Dream', '', '#Dream> has no word'],
    ['a value with no word in its field', 'p:state p:WorkPlan', '', '`state` of <'],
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
    const result = read(`:one a p:WorkPlan ; p:title "One" ; ${statements} . ${others}`);

    expect(result).toMatchObject({ ok: false, error: { name: 'bad-plan' } });
    expect(!result.ok && result.error.message).toMatch(/^alpha\/a\.ttl: /u);
    expect(!result.ok && result.error.message).toContain(why);
  });

  it('is told with every fault that it has', () => {
    const result = read(':one a p:WorkPlan ; p:colour "red" ; p:writes "a"@en .');

    expect(!result.ok && result.error.message).toMatch(/`writes`.*#colour>/u);
  });

  it('is refused where it does not say of which level it is', () => {
    const result = read(':one p:hasCriterion :two . :two p:text "So" .');

    expect(!result.ok && result.error.message).toContain('Say of the plan of which level it is');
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

describe('a file of Turtle in a folder that is left out', () => {
  it('tells of which levels its plans are, and is not judged', () => {
    expect(typesIn(':one a p:Vision ; p:colour "red" . :two a p:WorkPlan .')).toBe(
      '---\ntype:\n  - Vision\n  - WorkPlan\n---\n',
    );
  });

  it.each([':one rdfs:label "One" .', ':one a'])(
    'tells nothing where it holds none: %s',
    (text) => {
      expect(typesIn(text)).toBeUndefined();
    },
  );
});
