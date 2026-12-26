/**
 * What may stand in a file of themes: a scheme, its concepts, and nothing else. Such a file is no part
 * of what the version of the ontology is of, so anything else in it could change a rule unseen.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import { PLAN, RDF_TYPE, RDFS_LABEL, SKOS } from './vocabulary.js';

const CONCEPT = `${SKOS}Concept`;
const SCHEME = `${SKOS}ConceptScheme`;
const IN_SCHEME = `${SKOS}inScheme`;

/** What each text says of a concept, and of a scheme. */
const TEXTS = ['http://purl.org/dc/terms/identifier', RDFS_LABEL, `${SKOS}definition`] as const;

/** One kind of thing that may stand in the file: how its address starts, and what is said of it. */
interface Kind {
  readonly start: string;
  readonly texts: ReadonlySet<string>;
}

const KINDS: ReadonlyMap<string, Kind> = new Map([
  [CONCEPT, { start: 'https://example.org/oce/theme/', texts: new Set(TEXTS) }],
  [
    SCHEME,
    { start: 'https://example.org/oce/themes/', texts: new Set([...TEXTS, `${PLAN}themesOf`]) },
  ],
]);

/** Whether a statement is one of those that the list allows. */
function isAllowed({ subject, predicate, object }: Quad, schemes: ReadonlySet<string>): boolean {
  const [type, kind] = [...KINDS].find(([, { start }]) => subject.value.startsWith(start)) ?? [];
  if (kind === undefined || subject.termType !== 'NamedNode') {
    return false;
  }
  if (predicate.value === RDF_TYPE) {
    return object.value === type;
  }
  if (predicate.value === IN_SCHEME) {
    return type === CONCEPT && schemes.has(object.value);
  }
  return object.termType === 'Literal' && kind.texts.has(predicate.value);
}

/** The first statement of a file of themes that may not stand there, in words, or nothing. */
export function strayInThemes(quads: readonly Quad[]): string | undefined {
  const schemes = new Set(
    quads
      .filter(({ predicate, object }) => predicate.value === RDF_TYPE && object.value === SCHEME)
      .map(({ subject }) => subject.value),
  );
  const stray = quads.find((one) => !isAllowed(one, schemes));
  return stray === undefined
    ? undefined
    : `it says "${stray.subject.value} ${stray.predicate.value} ${stray.object.value}". A file of themes holds a skos:ConceptScheme and the skos:Concepts of it, each with its identifier, its label and its definition, and nothing else. A term, a state or a step is for planning.ttl.`;
}
