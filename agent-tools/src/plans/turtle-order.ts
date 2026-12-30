/**
 * The order of the parts of a plan in Turtle, which has none of its own: each part of a list says
 * its place in it.
 *
 * No mark covers the order of goals or of proofs, as none does on a page: there the order is in the
 * layout alone, and here the place of such a part is taken out before a mark is made.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import { wholeOf } from './turtle-values.js';
import { PLAN, XSD_INTEGER } from './vocabulary.js';

/** The property that says where a part stands in its list. */
export const PLACE = `${PLAN}place`;

/** The relationships to parts whose place a page gives too. A list, and not the ontology's domain, so that a wider domain changes no mark. */
const PLACE_ON_PAGE: ReadonlySet<string> = new Set(
  ['hasStage', 'hasPullRequest', 'hasStep'].map((name) => PLAN + name),
);

/** Whether the page gives the place of the parts that a relationship leads to. */
export const givesPlace = (property: string): boolean => PLACE_ON_PAGE.has(property);

/** The place of a part: nothing where it says none, and no number where what it says is no one place. */
function placeOf(own: readonly Quad[] = []): number | undefined {
  const [first, ...more] = own.filter(({ predicate }) => predicate.value === PLACE);
  if (first === undefined) {
    return undefined;
  }
  const { object } = first;
  const isWhole = object.termType === 'Literal' && object.datatype.value === XSD_INTEGER;
  return more.length === 0 && isWhole ? (wholeOf(object.value) ?? Number.NaN) : Number.NaN;
}

/**
 * Give the statements that lead to the parts of one list in the order of the places. Where no part
 * has a place, they stand as in the file.
 */
export function inPlace(
  stated: readonly Quad[],
  said: ReadonlyMap<string, readonly Quad[]>,
  faults: string[],
): readonly Quad[] {
  const [first, ...more] = stated;
  // A page may give one part alone any place, and a rule judges it there.
  if (first === undefined || (more.length === 0 && givesPlace(first.predicate.value))) {
    return stated;
  }
  const placed = stated.map((one) => ({ one, place: placeOf(said.get(one.object.value)) }));
  if (placed.every(({ place }) => place === undefined)) {
    return stated;
  }
  const sorted = placed.toSorted((a, b) => (a.place ?? 0) - (b.place ?? 0));
  if (sorted.some(({ place }, index) => place !== index + 1)) {
    faults.push(
      `The parts under <${first.predicate.value}> of <${first.subject.value}> have no one order. Give each a \`place\`, counted from 1, with none doubled and none left out, or give none of them one.`,
    );
  }
  return sorted.map(({ one }) => one);
}
