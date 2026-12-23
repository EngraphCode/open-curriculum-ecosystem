/**
 * Small graphs for tests, written as Turtle.
 */

import { namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import { Parser } from 'n3';

import { fromEngineTerm } from '../terms.js';

const PREFIXES = `
  @prefix sh: <http://www.w3.org/ns/shacl#> .
  @prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
  @prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
  @prefix owl: <http://www.w3.org/2002/07/owl#> .
  @prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
  @prefix ex: <https://example.test/> .
  @prefix rule: <https://example.test/rules/> .
`;

/** The whole address of a name under `ex:`. */
export function ex(name: string): string {
  return `https://example.test/${name}`;
}

/** The quads of a Turtle text, with the prefixes above in place. */
export function turtle(text: string): readonly Quad[] {
  return new Parser().parse(PREFIXES + text).flatMap((parsed) => {
    const subject = fromEngineTerm(parsed.subject);
    const object = fromEngineTerm(parsed.object);
    return subject === undefined || subject.termType === 'Literal' || object === undefined
      ? []
      : [quad(subject, namedNode(parsed.predicate.value), object)];
  });
}
