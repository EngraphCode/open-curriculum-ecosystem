import { namedNode, quad } from '@oaknational/graph-core/data-factory';
import { unwrapOr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { parseTurtle, turtleTokens } from './index.js';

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
