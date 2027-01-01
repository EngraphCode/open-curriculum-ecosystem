import {
  blankNode,
  literal,
  namedNode,
  quad,
  tripleTerm,
} from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import { unwrap, unwrapOr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { parseTurtle, turtleComments, turtleTokens } from './index.js';

// A minimal SKOS Turtle fixture. Five quads represent the smallest
// SKOS scheme that exercises the invariants the parser must preserve:
//   1 ConceptScheme declaration (rdf:type)
//   2 Concept declarations (rdf:type × 2)
//   1 hasTopConcept relation (scheme → concept)
//   1 broader relation (concept-1 → concept-2)
// = 5 quads. The named-domain rationale (named concepts + their
// taxonomic relation) means the count is a domain fact, not a test-
// author choice.
const SKOS_TURTLE_FIXTURE = `
@prefix skos: <http://www.w3.org/2004/02/skos/core#> .
@prefix ex: <https://example.test/concepts/> .

ex:scheme a skos:ConceptScheme ;
  skos:hasTopConcept ex:concept-1 .

ex:concept-1 a skos:Concept .

ex:concept-2 a skos:Concept ;
  skos:broader ex:concept-1 .
`;

const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';
const SKOS_CONCEPT_SCHEME = 'http://www.w3.org/2004/02/skos/core#ConceptScheme';
const SKOS_CONCEPT = 'http://www.w3.org/2004/02/skos/core#Concept';
const SKOS_HAS_TOP_CONCEPT = 'http://www.w3.org/2004/02/skos/core#hasTopConcept';
const SKOS_BROADER = 'http://www.w3.org/2004/02/skos/core#broader';
const EX_SCHEME = 'https://example.test/concepts/scheme';
const EX_CONCEPT_1 = 'https://example.test/concepts/concept-1';
const EX_CONCEPT_2 = 'https://example.test/concepts/concept-2';

describe('parseTurtle', () => {
  it('parses a minimal SKOS scheme into the five expected quads', () => {
    const result = parseTurtle(SKOS_TURTLE_FIXTURE);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    const { dataset } = result.value;

    expect(dataset.size).toBe(5);
    expect(
      dataset.has(quad(namedNode(EX_SCHEME), namedNode(RDF_TYPE), namedNode(SKOS_CONCEPT_SCHEME))),
    ).toBe(true);
    expect(
      dataset.has(
        quad(namedNode(EX_SCHEME), namedNode(SKOS_HAS_TOP_CONCEPT), namedNode(EX_CONCEPT_1)),
      ),
    ).toBe(true);
    expect(
      dataset.has(quad(namedNode(EX_CONCEPT_1), namedNode(RDF_TYPE), namedNode(SKOS_CONCEPT))),
    ).toBe(true);
    expect(
      dataset.has(quad(namedNode(EX_CONCEPT_2), namedNode(RDF_TYPE), namedNode(SKOS_CONCEPT))),
    ).toBe(true);
    expect(
      dataset.has(quad(namedNode(EX_CONCEPT_2), namedNode(SKOS_BROADER), namedNode(EX_CONCEPT_1))),
    ).toBe(true);
  });

  it('returns deterministic Datasets on repeated parses of the same input', () => {
    const first = parseTurtle(SKOS_TURTLE_FIXTURE);
    const second = parseTurtle(SKOS_TURTLE_FIXTURE);

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (!first.ok || !second.ok) {
      return;
    }

    expect(first.value.dataset.size).toBe(second.value.dataset.size);
    for (const q of first.value.dataset) {
      expect(second.value.dataset.has(q)).toBe(true);
    }
  });

  it('returns err turtle-syntax when the input is not valid Turtle', () => {
    const result = parseTurtle('this is not turtle <<< <<<');

    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.error.kind).toBe('turtle-syntax');
  });

  it('returns ok with an empty Dataset for empty input', () => {
    const result = parseTurtle('');

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.value.dataset.size).toBe(0);
    expect(result.value.sourceMap.size).toBe(0);
  });

  it('populates sourceMap with a turtle-location entry for every emitted quad', () => {
    const result = parseTurtle(SKOS_TURTLE_FIXTURE);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    const { dataset, sourceMap } = result.value;

    expect(sourceMap.size).toBe(dataset.size);
    for (const location of sourceMap.values()) {
      expect(location.kind).toBe('turtle-location');
    }
  });
});

/** The statements of a text, with the prefix `ex:` in place, or why it was refused. */
function statementsOf(turtle: string): readonly Quad[] {
  const result = parseTurtle(`@prefix ex: <https://example.test/> .\n${turtle}`);
  return [...unwrap(result).dataset];
}

describe('parseTurtle, of a statement that has an id of its own', () => {
  const ex = (name: string) => namedNode(`https://example.test/${name}`);
  const reifies = namedNode('http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies');
  const [plan, title, text] = [ex('plan'), ex('title'), literal('A title', 'en')];

  it('gives the statement as a plain file does, and its id beside it', () => {
    const plain = statementsOf('ex:plan ex:title "A title"@en .');

    expect(plain).toStrictEqual([quad(plan, title, text)]);
    expect(statementsOf('ex:plan ex:title "A title"@en ~ ex:id .')).toStrictEqual([
      ...plain,
      quad(ex('id'), reifies, tripleTerm(plan, title, text)),
    ]);
  });

  it('gives both ids of a statement that has two', () => {
    const statement = tripleTerm(plan, title, text);

    expect(statementsOf('ex:plan ex:title "A title"@en ~ ex:id ~ ex:other .')).toStrictEqual([
      quad(plan, title, text),
      quad(ex('id'), reifies, statement),
      quad(ex('other'), reifies, statement),
    ]);
  });

  it('gives the id of a statement inside a node with no address, and of the one that leads there', () => {
    const statements = statementsOf(
      'ex:plan ex:part [ ex:title "A title"@en ~ ex:inner ] ~ ex:outer .',
    );
    const part =
      statements.map(({ subject }) => subject).find(({ termType }) => termType === 'BlankNode') ??
      blankNode('no such node');

    expect(new Set(statements)).toStrictEqual(
      new Set([
        quad(plan, ex('part'), part),
        quad(ex('outer'), reifies, tripleTerm(plan, ex('part'), part)),
        quad(part, title, text),
        quad(ex('inner'), reifies, tripleTerm(part, title, text)),
      ]),
    );
  });

  it('gives a statement about a statement about a statement', () => {
    const inner = tripleTerm(plan, title, text);

    expect(
      statementsOf('ex:a ex:says <<( ex:b ex:says <<( ex:plan ex:title "A title"@en )>> )>> .'),
    ).toStrictEqual([quad(ex('a'), ex('says'), tripleTerm(ex('b'), ex('says'), inner))]);
  });

  it('gives each id of a number, and of the statements of a list', () => {
    const rdf = (name: string) => namedNode(`http://www.w3.org/1999/02/22-rdf-syntax-ns#${name}`);
    const size = literal('1.10', namedNode('http://www.w3.org/2001/XMLSchema#decimal'));
    const statements = statementsOf(`ex:plan ex:size 1.10 ~ ex:id1 ~ ex:id2 .
      <https://example.test/cell> <${rdf('first').value}> ex:b ~ ex:id3 .`);

    expect(statements).toStrictEqual([
      quad(plan, ex('size'), size),
      quad(ex('id1'), reifies, tripleTerm(plan, ex('size'), size)),
      quad(ex('id2'), reifies, tripleTerm(plan, ex('size'), size)),
      quad(ex('cell'), rdf('first'), ex('b')),
      quad(ex('id3'), reifies, tripleTerm(ex('cell'), rdf('first'), ex('b'))),
    ]);
  });

  it.each([
    ['as a value', '<urn:a> <urn:p> "x"@ar--rtl .'],
    [
      'beside the same text with none',
      '<urn:a> <urn:p> "x"@ar ~ <urn:i> , "x"@ar--rtl ~ <urn:j> .',
    ],
    ['inside a statement as a term', '<urn:a> <urn:p> <<( <urn:b> <urn:p> "x"@ar--ltr )>> .'],
  ])('refuses a text with a base direction, %s', (_, turtle) => {
    expect(parseTurtle(turtle)).toStrictEqual({
      ok: false,
      error: {
        kind: 'unsupported-term',
        position: 'object',
        termType: 'Literal with a base direction',
      },
    });
  });

  it('has a place in the source map for the statement and for its id', () => {
    const result = parseTurtle('<urn:a> <urn:p> "x"\n  ~ <urn:id> .');

    expect(result.ok && [...result.value.sourceMap.values()]).toStrictEqual([
      { kind: 'turtle-location', line: 1, column: null },
      { kind: 'turtle-location', line: 2, column: null },
    ]);
  });
});

describe('turtleComments', () => {
  it('gives the text of each comment in its order, wherever it stands', () => {
    const text = '# One.\n<urn:a> # Two.\r\n  <urn:p> 1 , #three\n  # Four # five.\n  2 .\n#';

    expect(turtleComments(text)).toStrictEqual({
      ok: true,
      value: [' One.', ' Two.', 'three', ' Four # five.', ''],
    });
  });

  it.each([
    ['an address', '<urn:a#b> <urn:p> <urn:c#> .'],
    ['a text', '<urn:a> <urn:p> "a # b", \'a # b\' .'],
    ['a text of several lines', '<urn:a> <urn:p> """a\n# b\n""", \'\'\'a\n# b\'\'\' .'],
    ['a name', '@prefix x: <urn:> . x:a\\#b x:p 1 .'],
  ])('gives none for the mark of one in %s', (_, text) => {
    expect(turtleComments(text)).toStrictEqual({ ok: true, value: [] });
  });

  it('says why, for a text that has no tokens of Turtle', () => {
    expect(turtleComments('# One.\nx:a "no end')).toMatchObject({
      ok: false,
      error: { kind: 'turtle-syntax' },
    });
  });
});

describe('turtleTokens', () => {
  it('gives each token its kind, its value with no escape, and its place in the text', () => {
    const text = '<urn:\\u0061> x:b\\,c "d" .';

    expect(turtleTokens(text)).toStrictEqual({
      ok: true,
      value: [
        { kind: 'IRI', value: 'urn:a', prefix: '', from: 0, to: 12 },
        { kind: 'prefixed', value: 'b,c', prefix: 'x', from: 13, to: 19 },
        { kind: 'literal', value: 'd', prefix: '', from: 20, to: 23 },
        { kind: '.', value: '', prefix: '', from: 24, to: 25 },
      ],
    });
  });

  it.each([
    ['a byte-order mark', '\uFEFF'],
    ['a comment', '# x:a\n  '],
    ['lines that end in each way', '\r\n\r\n\t'],
    ['a text of several lines', '"""one\r\ntwo\n""" '],
    ['a text of several lines in the other quotes', "'''one\n'' x:a''' "],
  ])('gives the place of what stands after %s', (_, before) => {
    expect(unwrapOr(turtleTokens(`${before}x:a`), []).at(-1)).toStrictEqual({
      kind: 'prefixed',
      value: 'a',
      prefix: 'x',
      from: before.length,
      to: before.length + 3,
    });
  });

  it('says why, for a text that has no tokens of Turtle', () => {
    expect(turtleTokens('x:a "no end')).toMatchObject({
      ok: false,
      error: { kind: 'turtle-syntax' },
    });
  });
});
