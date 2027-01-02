/**
 * What a file of Turtle speaks of: which subject is its plan, and which belongs to what.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import type { PageTerms } from './page-terms.js';
import { PLAN, PLAN_BASE, RDF_TYPE } from './vocabulary.js';

/** The statements of one file, by what each is about. */
export type Said = ReadonlyMap<string, readonly Quad[]>;

/** The classes of a record, which is no plan, and may have a field of one. */
export const RECORD_CLASSES: ReadonlySet<string> = new Set([
  `${PLAN}DecisionRecord`,
  `${PLAN}ThingInUse`,
]);

/** Whether something of the file is said to be one of these. */
export const isA = (own: readonly Quad[], ...types: readonly string[]): boolean =>
  own.some(({ predicate, object }) => predicate.value === RDF_TYPE && types.includes(object.value));

/** An address as a person is told it. A node with none has a name that no file shows. */
export const shown = ({ termType, value }: Quad['subject']): string =>
  termType === 'NamedNode' ? `<${value}>` : 'with no address';

/** The statements of a file, by what each is about. */
export function saidIn(quads: readonly Quad[]): Said {
  const said = new Map<string, Quad[]>();
  for (const one of quads) {
    said.set(one.subject.value, [...(said.get(one.subject.value) ?? []), one]);
  }
  return said;
}

/** Add a subject of the file to those that are reached, and each that it leads to by such a statement. */
export function reach(
  address: string,
  said: Said,
  reached: Set<string>,
  isFollowed: (one: Quad) => boolean,
): void {
  const own = said.get(address);
  if (own === undefined || reached.has(address)) {
    return;
  }
  reached.add(address);
  for (const one of own.filter(({ object }) => object.termType !== 'Literal')) {
    if (isFollowed(one)) {
      reach(one.object.value, said, reached, isFollowed);
    }
  }
}

/** Each statement that says of something that it is a plan of some level. */
export const levelsIn = (
  quads: readonly Quad[],
  { levels }: Pick<PageTerms, 'levels'>,
): readonly Quad[] =>
  quads.filter(({ predicate, object }) => predicate.value === RDF_TYPE && levels.has(object.value));

/**
 * The plans of a file. Where none is of a level that is known, it is the one thing at the address of
 * a plan whose type has no word: a level that was renamed, or mistyped, as it may be on a page.
 */
export function plansIn(quads: readonly Quad[], terms: PageTerms): readonly string[] {
  const known = new Set(levelsIn(quads, terms).map(({ subject }) => subject.value));
  if (known.size > 0) {
    return [...known];
  }
  const typed = quads.filter(
    ({ subject, predicate, object }) =>
      predicate.value === RDF_TYPE &&
      subject.value.startsWith(PLAN_BASE) &&
      object.value.startsWith(PLAN) &&
      !terms.words.has(object.value),
  );
  const unknown = new Set(typed.map(({ subject }) => subject.value));
  return unknown.size === 1 ? [...unknown] : [];
}

/** Whether something in a file with no plan speaks as one, by a field that only a plan has, and is no record or part of one. */
export function isUntyped(said: Said, { onlyInPlans, holding }: PageTerms): boolean {
  const ofRecords = new Set<string>();
  for (const [address, own] of said) {
    if (
      own.some(
        ({ predicate, object }) => predicate.value === RDF_TYPE && RECORD_CLASSES.has(object.value),
      )
    ) {
      reach(address, said, ofRecords, ({ predicate }) => holding.has(predicate.value));
    }
  }
  return [...said].some(
    ([address, own]) =>
      !ofRecords.has(address) && own.some(({ predicate }) => onlyInPlans.has(predicate.value)),
  );
}
