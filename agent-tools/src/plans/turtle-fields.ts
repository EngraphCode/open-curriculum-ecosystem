/**
 * The front matter of a page, from the statements of a plan in Turtle: each field by its word, and
 * each part inside what holds it.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import type { PageTerms } from './page-terms.js';
import { nameOf } from './turtle-names.js';
import { givesPlace, inPlace, PLACE } from './turtle-order.js';
import { reach, type Said } from './turtle-subjects.js';
import { fieldValue, idOf, type FieldValue } from './turtle-values.js';
import { PLAN, RDF_TYPE } from './vocabulary.js';
import type { Field } from './words.js';

/** The property that names a field which is given no value, and is meant to be there. */
export const LEFT_EMPTY = `${PLAN}leftEmpty`;

/** The statements of one file, by what each is about, and what is found on the way through them. */
export interface Walk {
  readonly terms: PageTerms;
  /** Every word of the context. */
  readonly words: ReadonlySet<string>;
  readonly said: Said;
  /** Each plan and part that has its place in the page. */
  readonly placed: Set<string>;
  /** What a term with no word leads to, which stands or falls with that term. */
  readonly passedOn: string[];
  readonly faults: string[];
}

/** The words for what a plan is, or a part that says so of itself. */
const typesOf = (own: readonly Quad[], { terms, words }: Walk): readonly FieldValue[] =>
  own
    .filter(({ predicate }) => predicate.value === RDF_TYPE)
    .map(
      ({ object }) =>
        terms.words.get(object.value) ?? nameOf(object.value, (name) => words.has(name)),
    );

/** One value stands by itself, and several are a list, which is the shortest that a page can say it. */
const together = (values: readonly FieldValue[]): FieldValue =>
  values.length === 1 && values[0] !== undefined ? values[0] : values;

/** What each statement of a field gives, a part with all that it holds. */
function valuesOf(
  stated: readonly Quad[],
  property: string,
  field: Field,
  walk: Walk,
): readonly FieldValue[] {
  const { terms, words, said, faults } = walk;
  const isHeld = terms.holding.has(property);
  const notGiven = new Set(givesPlace(property) ? [] : [PLACE]);
  return (isHeld ? inPlace(stated, said, faults) : stated).flatMap((one) =>
    fieldValue(one, field, {
      isHeld,
      faults,
      isWord: (name) => words.has(name),
      partAt: (part) => fieldsIn(part, walk, notGiven),
    }),
  );
}

/** Give each statement whose term has no word as a page could: under the name of the term. */
function passOn(own: readonly Quad[], out: Map<string, FieldValue>, walk: Walk): void {
  const { terms, words, passedOn } = walk;
  const unknown = own.filter(
    ({ predicate: { value } }) => value !== RDF_TYPE && !terms.fields.has(value),
  );
  for (const property of new Set(unknown.map(({ predicate }) => predicate.value))) {
    const objects = unknown
      .filter(({ predicate }) => predicate.value === property)
      .map(({ object }) => object);
    passedOn.push(
      ...objects.filter(({ termType }) => termType !== 'Literal').map(({ value }) => value),
    );
    out.set(
      nameOf(property, (name) => words.has(name) || out.has(name)),
      together(objects.map(({ termType, value }) => (termType === 'BlankNode' ? 'a part' : value))),
    );
  }
}

/** The fields of a plan or of a part, in the order of the context, each part inside what holds it. */
export function fieldsIn(
  address: string,
  walk: Walk,
  notGiven: ReadonlySet<string>,
): Map<string, FieldValue> {
  const { terms, said, placed, faults } = walk;
  const out = new Map<string, FieldValue>([['id', idOf(address, faults)]]);
  if (placed.has(address)) {
    faults.push(
      `<${address}> stands in two places. Give each its own part, with an id of its own.`,
    );
    return out;
  }
  placed.add(address);
  const own = said.get(address) ?? [];
  const types = typesOf(own, walk);
  if (types.length > 0) {
    out.set('type', together(types));
  }
  for (const [property, field] of terms.fields) {
    const stated = own.filter(({ predicate }) => predicate.value === property);
    if (stated.length === 0 || notGiven.has(property)) {
      continue;
    }
    if (out.has(field.word)) {
      faults.push(
        `\`${field.word}\` of <${address}> is the word of <${property}> and of another property that it has, and a page can say only one of them. Take out the one that does not belong there.`,
      );
    }
    out.set(field.word, together(valuesOf(stated, property, field, walk)));
  }
  passOn(own, out, walk);
  return out;
}

/** Give each field that is said to be left empty as an empty list. */
export function leaveEmpty(
  own: readonly Quad[],
  out: Map<string, FieldValue>,
  faults: string[],
): void {
  for (const { object } of own.filter(({ predicate }) => predicate.value === LEFT_EMPTY)) {
    if (object.termType !== 'Literal' || out.has(object.value)) {
      faults.push(
        `\`leftEmpty\` names "${object.value}", which is no field that is left empty here. Name a field by its word, and give it no value.`,
      );
    } else {
      out.set(object.value, []);
    }
  }
}

/** Name what the file holds and the plan does not. */
export function refuseUnplaced({ said, placed, passedOn, faults }: Walk): void {
  for (const address of passedOn) {
    reach(address, said, placed, () => true);
  }
  for (const [address, [first]] of said) {
    if (!placed.has(address)) {
      const what =
        first?.subject.termType === 'BlankNode' ? 'A part with no address' : `<${address}>`;
      faults.push(
        `${what} is held by no plan here. Let the plan, or a part of it, hold it by a relationship that the ontology says holds a part, or take it out.`,
      );
    }
  }
}
