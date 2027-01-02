/** Proves what a relation may make beside links between two nodes, and that one may ask for what another makes. */

import { ok, type Result } from '@oaknational/result';
import type { Quad } from '@oaknational/graph-core/term';
import { describe, expect, it } from 'vitest';

import { derive, readyRelations, type ReadyRelation } from './derive.js';
import { ex, turtle } from './test-helpers/turtle.js';
import type { GraphError } from './types.js';

const shelf = turtle(`
  ex:cellar ex:holds ex:one , ex:two , [ ex:size 3 ] ; ex:path "a/cellar" .
  ex:one ex:size 7 ; ex:near ex:two .
`);
const VOCABULARY = {
  terms: new Set(['holds', 'path', 'size', 'near', 'by', 'in', 'at', 'Large'].map(ex)),
  relations: new Set(['near', 'by', 'in', 'at'].map(ex)),
  texts: new Set(['path', 'size'].map(ex)),
};
const PREFIXES = `PREFIX ex: <${ex('')}>\nPREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>\n`;

/** Relations by their names. */
type Texts = Readonly<Record<string, string>>;

const ready = (texts: Texts): Result<readonly ReadyRelation[], GraphError> =>
  readyRelations(
    Object.entries(texts).map(([name, text]) => ({ name, text: PREFIXES + text })),
    VOCABULARY,
  );

/** A statement as its three values. A node with no address is shown as such, since its label is the parser's own. */
const inWords = ({ subject, predicate, object }: Quad): string =>
  [subject, predicate, object]
    .map(({ termType, value }) =>
      termType === 'BlankNode' ? '[]' : value.replace(ex(''), '').replace(/^.*#/u, ''),
    )
    .join(' ');

/** Any message that holds a text. */
const saying = (text: string): unknown => expect.stringContaining(text);

/** What each relation makes of the shelf, by its name. */
function made(texts: Texts): Result<Record<string, readonly string[]>, GraphError> {
  const relations = ready(texts);
  const derived = relations.ok ? derive(shelf, relations.value) : relations;
  return derived.ok
    ? ok(
        Object.fromEntries(
          derived.value.map(({ name, quads }) => [
            name,
            quads.map(inWords).toSorted((a, b) => a.localeCompare(b)),
          ]),
        ),
      )
    : derived;
}

const large =
  'CONSTRUCT { ?thing a ?class } { ?thing ex:size ?size FILTER(?size > 5) BIND(ex:Large AS ?class) }';
const by = 'CONSTRUCT { ?thing ex:by ?large } { ?large a ex:Large ; ex:near ?thing }';
const within = 'CONSTRUCT { ?place ex:in ?thing } { ?thing ex:by ?other . ?place ex:holds ?thing }';

describe('what a relation may make', () => {
  it('is a text or a number, where the vocabulary says so', () => {
    const number = 'CONSTRUCT { ?thing ex:path ?size } { ?thing ex:size ?size }';
    const text = 'CONSTRUCT { ?thing ex:size ?path } { ?place ex:holds ?thing ; ex:path ?path }';

    expect(made({ number })).toStrictEqual(ok({ number: ['[] path 3', 'one path 7'] }));
    expect(made({ text })).toStrictEqual(
      ok({ text: ['[] size a/cellar', 'one size a/cellar', 'two size a/cellar'] }),
    );
  });

  it.each([
    ['as the word a', large],
    ['by its name', large.replace(' a ', ' rdf:type ')],
  ])('is the class of a node, written %s, which no vocabulary has to declare', (_, text) => {
    expect(made({ text })).toStrictEqual(ok({ text: ['one type Large'] }));
  });

  it.each([
    [
      'a node in the place of a text',
      'CONSTRUCT { ?a ex:path ?b } { ?a ex:holds ?b }',
      'no text or number in ?b',
    ],
    [
      'nothing in the place of a text',
      'CONSTRUCT { ?a ex:path ?b } { ?a ex:size ?size OPTIONAL { ?a ex:holds ?b } }',
      'no text or number in ?b',
    ],
    [
      'a text in the place of a node',
      'CONSTRUCT { ?a ex:near ?b } { ?a ex:path ?b }',
      'no node in ?b',
    ],
    ['a text in the place of a class', 'CONSTRUCT { ?a a ?b } { ?a ex:path ?b }', 'no node in ?b'],
  ])('is not %s', (_, text, says) => {
    expect(made({ text })).toMatchObject({
      ok: false,
      error: { name: 'bad-row', relation: 'text', message: saying(says) },
    });
  });
});

describe('a relation that asks for what another makes', () => {
  it.each([[{ large, by, within }], [{ within, by, large }], [{ by, within, large }]])(
    'finds it, in whatever order they are given',
    (texts) => {
      expect(made(texts)).toStrictEqual(
        ok({ large: ['one type Large'], by: ['two by one'], within: ['cellar in two'] }),
      );
    },
  );

  it('finds it beside what the graph held', () => {
    const more = 'CONSTRUCT { ?a ex:near ?a } { ?a ex:size 7 }';
    const all = 'CONSTRUCT { ?a ex:in ?b } { ?a ex:near ?b }';

    expect(made({ all, more })).toStrictEqual(
      ok({ more: ['one near one'], all: ['one in one', 'one in two'] }),
    );
  });

  it('finds by a variable nothing that the others make, and all that the graph held', () => {
    const at = 'CONSTRUCT { ?a ex:at ?place } { ?place ex:holds ?a }';
    // What `at` makes is there for this one, and has to be gone once it has run.
    const ofAt = 'CONSTRUCT { ?place ex:by ?a } { ?a ex:at ?place }';
    // This makes what the graph has already, and that has to stay there once `by` has run.
    const held =
      'CONSTRUCT { ?a ex:near ?b } { ?a ex:size 7 . ?place ex:holds ?a , ?b FILTER(isIRI(?b) && ?a != ?b) }';
    const any = 'CONSTRUCT { ?a ex:in ?node } { ?a a ex:Large ; ?any ?node FILTER(isIRI(?node)) }';

    expect(made({ at, ofAt, held, large, by, any })).toMatchObject(
      ok({
        held: ['one near two'],
        by: ['two by one'],
        any: ['one in Large', 'one in two'],
      }),
    );
  });

  it('finds by a negated path all but that property that the graph held, and nothing that the others make', () => {
    const not = 'CONSTRUCT { ?a ex:in ?b } { ?a !ex:at ?b FILTER(isIRI(?b)) }';

    expect(made({ by, large, not })).toMatchObject(
      ok({ by: ['two by one'], not: ['cellar in one', 'cellar in two', 'one in two'] }),
    );
  });

  it('is refused by derive where that other is not handed over before it', () => {
    const relations = ready({ large, by });
    const alone = relations.ok ? relations.value.filter(({ name }) => name === 'by') : [];

    expect(derive(shelf, alone)).toMatchObject({
      ok: false,
      error: {
        name: 'relation-feeds-relation',
        relation: 'by',
        message: saying('what the relation large makes'),
      },
    });
  });

  it.each<[string, Texts, string]>([
    [
      'asks for what it makes itself',
      { one: 'CONSTRUCT { ?a ex:by ?b } { ?a ex:near|ex:by ?b }' },
      `The relation one asks for ${ex('by')}, which it makes itself.`,
    ],
    [
      'gives a class and asks for one',
      { one: large.replace('?thing ex:size', '?thing a ex:Large ; ex:size') },
      'rdf-syntax-ns#type, which it makes itself.',
    ],
    [
      'stands in a ring, of which each is named and no other',
      {
        last: 'CONSTRUCT { ?a ex:size ?b } { ?a ex:by ?c ; ex:path ?b }',
        first: 'CONSTRUCT { ?a ex:by ?b } { ?a ex:in ?b }',
        second: 'CONSTRUCT { ?a ex:in ?b } { ?a ex:near ?b }',
        third: 'CONSTRUCT { ?a ex:near ?b } { ?a ex:by ?b }',
      },
      `The relation first asks for ${ex('in')}, which second makes; second asks for ${ex('near')}, which third makes; third asks for ${ex('by')}, which first makes.`,
    ],
  ])('is refused where it %s', (_, texts, says) => {
    expect(made(texts)).toMatchObject({
      ok: false,
      error: { name: 'relation-feeds-relation', message: saying(says) },
    });
  });

  it('is named by the error where it asks for what it makes itself', () => {
    const one = 'CONSTRUCT { ?a ex:by ?b } { ?a ex:near|ex:by ?b }';

    expect(made({ one, large })).toMatchObject({ ok: false, error: { relation: 'one' } });
  });

  it('is named by no error of a ring of more than one, which is about them all', () => {
    const one = 'CONSTRUCT { ?a ex:by ?b } { ?a ex:in ?b }';
    const two = 'CONSTRUCT { ?a ex:in ?b } { ?a ex:by ?b }';
    const relations = ready({ one, two });

    expect(relations.ok ? undefined : Object.keys(relations.error)).toStrictEqual([
      'name',
      'message',
    ]);
  });
});

describe('the name of a relation', () => {
  it('is refused where it stands twice, since what waits for both could miss one in silence', () => {
    const twice = [large, by, large.replace('ex:Large', 'ex:Small')].map((text, at) => ({
      name: at === 1 ? 'by' : 'same',
      text: PREFIXES + text,
    }));
    const vocabulary = { ...VOCABULARY, terms: new Set([...VOCABULARY.terms, ex('Small')]) };

    expect(readyRelations(twice, vocabulary)).toMatchObject({
      ok: false,
      error: {
        name: 'relation-held-twice',
        relation: 'same',
        message: saying('The relation same: Another relation has this name too'),
      },
    });
  });
});
