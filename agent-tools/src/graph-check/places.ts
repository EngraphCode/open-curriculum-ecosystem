/**
 * Finds the files in which the subject of a finding stands, and a name for it that a person can look for.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import { addressOfFile } from './read-files.js';
import { lastWord, type ReadFile } from './read-turtle.js';

/** The part of a term that tells it from others. */
type Term = Pick<Quad['subject'] | Quad['object'], 'termType'> & { readonly value: string };

/** Where a subject stands, and what to call it. */
interface Place {
  readonly subject: string;
  readonly files: readonly string[];
}

const keyOf = ({ termType, value }: Term): string => `${termType} ${value}`;

/** What a set of files says of each thing, and what leads to it. */
class Index {
  readonly #holders = new Map<string, Set<string>>();
  readonly #mentions = new Map<string, Set<string>>();
  readonly #leads = new Map<string, Quad>();

  constructor(files: readonly ReadFile[]) {
    for (const { path, quads } of files) {
      Index.#add(this.#holders, keyOf(addressOfFile(path)), path);
      for (const statement of quads) {
        const { subject, object } = statement;
        Index.#add(this.#holders, keyOf(subject), path);
        if (object.termType !== 'TripleTerm') {
          Index.#add(this.#mentions, keyOf(object), path);
          this.#leads.set(keyOf(object), statement);
        }
      }
    }
  }

  static #add(map: Map<string, Set<string>>, key: string, path: string): void {
    const paths = map.get(key) ?? new Set();
    map.set(key, paths.add(path));
  }

  /** The files that say something of a term. */
  holdersOf(term: Term): readonly string[] {
    return [...(this.#holders.get(keyOf(term)) ?? [])];
  }

  /** The files that name a term in what they say of something else. */
  mentionsOf(term: Term): readonly string[] {
    return [...(this.#mentions.get(keyOf(term)) ?? [])];
  }

  /** What to call a term: a node with no address is told by the nearest address that leads to it. */
  nameOf(term: Term): string {
    const steps: string[] = [];
    const seen = new Set<string>();
    let at = term;
    while (at.termType === 'BlankNode' && !seen.has(at.value)) {
      seen.add(at.value);
      const lead = this.#leads.get(keyOf(at));
      if (lead === undefined) {
        break;
      }
      steps.unshift(lastWord(lead.predicate.value));
      at = lead.subject;
    }
    return [at.value, ...steps].join(' > ');
  }
}

/**
 * Look a subject up, in the first of these sets of files that says something of it. Only where none does, it is looked
 * up in the first that names it. What to call it comes from the same set.
 *
 * @param sets - the files of today, those of before and those of the ontology, in this order
 */
export function placeFinder(sets: readonly (readonly ReadFile[])[]): (subject: Term) => Place {
  const indexes = sets.map((files) => new Index(files));
  return (subject) => {
    const places = [
      ...indexes.map((index) => ({ index, files: index.holdersOf(subject) })),
      ...indexes.map((index) => ({ index, files: index.mentionsOf(subject) })),
    ];
    const place = places.find(({ files }) => files.length > 0);
    return place === undefined
      ? { subject: subject.value, files: [] }
      : { subject: place.index.nameOf(subject), files: place.files };
  };
}
