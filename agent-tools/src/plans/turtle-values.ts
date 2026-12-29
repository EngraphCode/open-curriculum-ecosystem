/**
 * One statement of Turtle, as the value that a page gives in its field.
 *
 * @packageDocumentation
 */

import type { Literal, Quad } from '@oaknational/graph-core/term';

import { nameOf } from './turtle-names.js';
import { PLAN, PLAN_BASE, XSD_BOOLEAN, XSD_INTEGER, XSD_STRING } from './vocabulary.js';
import type { Field } from './words.js';

/** A value of a front matter, before it is YAML. */
export type FieldValue =
  string | number | boolean | readonly FieldValue[] | ReadonlyMap<string, FieldValue>;

/** What the value of a field is worked out with. */
interface Around {
  /** Whether what the field leads to is a part that stands inside it. */
  readonly isHeld: boolean;
  readonly faults: string[];
  /** Whether a name is a word of the context. */
  readonly isWord: (name: string) => boolean;
  readonly partAt: (address: string) => FieldValue;
}

/** The id of a plan or of a part, by its address. */
export function idOf(address: string, faults: string[]): string {
  if (!address.startsWith(PLAN_BASE)) {
    faults.push(`<${address}> is no address of a plan or a part, which starts with ${PLAN_BASE}.`);
  }
  return address.slice(PLAN_BASE.length);
}

/** An address without what the field leaves out of it. */
function shortOf(address: string, { base = PLAN_BASE }: Field): string {
  return address.startsWith(base) ? address.slice(base.length) : address;
}

/** A whole number, or nothing where a page would lose a digit of it. */
export function wholeOf(value: string): number | undefined {
  const whole = /^[+-]?\d+$/u.test(value) ? Number(value) : undefined;
  return Number.isSafeInteger(whole) ? whole : undefined;
}

/** What a value is on a page, by its type in Turtle, for a field whose context names no type. */
const PLAIN = new Map<string, (value: string) => FieldValue | undefined>([
  [XSD_STRING, (value) => value],
  [XSD_INTEGER, wholeOf],
  [XSD_BOOLEAN, (value) => (['true', 'false'].includes(value) ? value === 'true' : undefined)],
]);

/** The value of a text of Turtle, or nothing where a page would give it as another. One in a language has a type of its own. */
function plainOf({ value, datatype }: Literal, { type }: Field): FieldValue | undefined {
  if (type !== undefined) {
    return datatype.value === type ? value : undefined;
  }
  return PLAIN.get(datatype.value)?.(value);
}

/** The value of an address, or nothing where the field takes no such one. */
function addressedOf(address: string, field: Field, around: Around): FieldValue | undefined {
  if (field.type === '@id') {
    return shortOf(address, field);
  }
  if (field.type === '@vocab') {
    const word = field.values.get(address);
    return word ?? (address.startsWith(PLAN) ? nameOf(address, around.isWord) : undefined);
  }
  return field.type === undefined && around.isHeld ? around.partAt(address) : undefined;
}

/** Give what a page has for one statement: nothing, and a fault, where it could have none that says the same. */
export function fieldValue(
  { subject, object }: Quad,
  field: Field,
  around: Around,
): readonly FieldValue[] {
  let value: FieldValue | undefined;
  if (object.termType === 'NamedNode') {
    value = addressedOf(object.value, field, around);
  } else if (object.termType === 'Literal' && !around.isHeld) {
    value = plainOf(object, field);
  }
  if (value !== undefined) {
    return [value];
  }
  const shown = object.termType === 'NamedNode' ? `<${object.value}>` : `"${object.value}"`;
  const what = object.termType === 'BlankNode' ? 'a part with no address' : shown;
  around.faults.push(
    `\`${field.word}\` of <${subject.value}> cannot be ${what}, by the context and the relationships of the ontology. Give it a word, a part, an address or a value of the kind that they have for it.`,
  );
  return [];
}
