/**
 * Whether the context and the terms of the usage events ontology spell each word
 * alike.
 *
 * A word of an event is written in two places: the context gives it an address,
 * and the term at that address has it as its label.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import { RDF_TYPE, RDFS_LABEL } from '../../rdf/vocabulary.js';
import { wordsOf } from '../../rdf/context-words.js';
import type { EventOntology } from '../../usage-events/event-ontology.js';
import { USAGE } from '../../usage-events/vocabulary.js';

/** Every value of a list, and every role: whatever is of a class of this ontology. */
function valuesIn(terms: readonly Quad[]): readonly string[] {
  return terms
    .filter(
      ({ predicate, object }) => predicate.value === RDF_TYPE && object.value.startsWith(USAGE),
    )
    .map(({ subject }) => subject.value);
}

/** Say, each as one line, where a word is spelled in one of the two places only, or in two ways. */
export function checkWords({ context, terms }: EventOntology): readonly string[] {
  const words = wordsOf(JSON.stringify({ '@context': context }));
  const labels = new Map(
    terms
      .filter(({ predicate }) => predicate.value === RDFS_LABEL)
      .map(({ subject, object }) => [subject.value, object.value]),
  );
  const notAlike = [...words]
    .filter(([address, word]) => address.startsWith(USAGE) && labels.get(address) !== word)
    .map(
      ([address, word]) => `${address} is "${word}" in the context, and has another label or none`,
    );
  const notInContext = valuesIn(terms)
    .filter((address) => !words.has(address))
    .map((address) => `${address} is a value of a list, and has no word in the context`);
  return [...notAlike, ...notInContext];
}
