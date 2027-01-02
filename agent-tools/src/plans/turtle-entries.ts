/**
 * The prose of a plan that is held as entries, joined into the blocks that it was cut from.
 *
 * Each goal, reason, step and wait may be an entry of its own. All that reads a plan was made for one
 * text in each field, and the marks of an agreement are made from that text. So the entries are
 * joined here, to the letter, before anything else looks at the file. What only the entries say, such
 * as what one is read as, is set aside for the graph and for the version: no page has it, and no agreement covers it.
 *
 * @packageDocumentation
 */

import { literal, quad } from '@oaknational/graph-core/data-factory';
import type { NamedNode, Quad } from '@oaknational/graph-core/term';

import type { PageTerms } from './page-terms.js';
import { PLACE } from './turtle-order.js';
import { isA, levelsIn, saidIn, shown } from './turtle-subjects.js';
import { refuseUntold, TOLD_TYPES } from './turtle-told.js';
import { wholeOf } from './turtle-values.js';
import { PLAN, XSD_INTEGER, XSD_STRING } from './vocabulary.js';

const ENTRY = `${PLAN}Entry`;
const LIST_ORDER = `${PLAN}ListOrder`;
const ORDER_IN = `${PLAN}orderIn`;

/** The classes of what no page has. */
const ASIDE = [ENTRY, ...TOLD_TYPES, LIST_ORDER];

/** The statements of a file, with each field in one text. */
export interface JoinedEntries {
  /** What the plan says, as it would be if no field were in entries. */
  readonly quads: readonly Quad[];
  /** What is said of the entries, of what they tell to wait or not to wait, and of the orders of lists, as the file has it. */
  readonly setAside: readonly Quad[];
  /** What would be misread, each with what to do. The statements are of use only where there is none. */
  readonly faults: readonly string[];
}

/** One entry, as its statements give it. */
interface Entry {
  readonly holder: NamedNode;
  readonly field: NamedNode;
  readonly place: number;
  readonly before: string;
  readonly text: string;
  readonly after: string;
}

/** A property of an entry: how its value is read, and what it is to be. */
interface Property<Value> {
  readonly address: string;
  readonly valueOf: (object: Quad['object']) => Value | undefined;
  readonly kind: string;
}

const addressIn = (object: Quad['object']): NamedNode | undefined =>
  object.termType === 'NamedNode' ? object : undefined;

/** A plain text, or nothing where it has a language or another type. */
export const textIn = (object: Quad['object']): string | undefined =>
  object.termType === 'Literal' && object.datatype.value === XSD_STRING ? object.value : undefined;

/** A whole number, or nothing where it is none. */
export function placeIn(object: Quad['object']): number | undefined {
  const isWhole = object.termType === 'Literal' && object.datatype.value === XSD_INTEGER;
  return isWhole ? wholeOf(object.value) : undefined;
}

const PLAIN_TEXT = 'one text, in no language and of no other type';

const ENTRY_OF: Property<NamedNode> = {
  address: `${PLAN}entryOf`,
  valueOf: addressIn,
  kind: 'one address, that of the plan or the part whose field it stands in',
};
const OF_FIELD: Property<NamedNode> = {
  address: `${PLAN}ofField`,
  valueOf: addressIn,
  kind: 'one address, that of the property whose text it is a piece of',
};
const ENTRY_PLACE: Property<number> = {
  address: PLACE,
  valueOf: placeIn,
  kind: 'one whole number, counted from 1',
};
const TEXT: Property<string> = { address: `${PLAN}text`, valueOf: textIn, kind: PLAIN_TEXT };
const BEFORE: Property<string> = {
  address: `${PLAN}layoutBefore`,
  valueOf: textIn,
  kind: `${PLAIN_TEXT}, or left out`,
};
const AFTER: Property<string> = {
  address: `${PLAN}layoutAfter`,
  valueOf: textIn,
  kind: `${PLAIN_TEXT}, or left out`,
};

/** Read one entry, or tell all that is wrong with it. */
function entryIn(own: readonly Quad[], faults: string[]): Entry | undefined {
  const [first] = own;
  if (first === undefined) {
    return undefined;
  }
  const name = shown(first.subject);
  const statedOf = (address: string): readonly Quad[] =>
    own.filter(({ predicate }) => predicate.value === address);
  const oneOf = <Value>({ address, valueOf, kind }: Property<Value>): Value | undefined => {
    const [stated, ...more] = statedOf(address);
    const value = stated === undefined || more.length > 0 ? undefined : valueOf(stated.object);
    if (value === undefined) {
      faults.push(`\`${address.slice(PLAN.length)}\` of the entry ${name} is to be ${kind}.`);
    }
    return value;
  };
  const anyOf = <Value>(property: Property<Value>): Value | undefined =>
    statedOf(property.address).length === 0 ? undefined : oneOf(property);
  const holder = oneOf(ENTRY_OF);
  const field = oneOf(OF_FIELD);
  const place = oneOf(ENTRY_PLACE);
  const text = oneOf(TEXT);
  const before = anyOf(BEFORE) ?? '';
  const after = anyOf(AFTER) ?? '';
  return holder === undefined || field === undefined || place === undefined || text === undefined
    ? undefined
    : { holder, field, place, before, text, after };
}

/** Join the entries of one field, in the order of their places, into the statement that they were. */
function fieldOf(entries: readonly [Entry, ...Entry[]], faults: string[]): Quad {
  const [{ holder, field }] = entries;
  const sorted = entries.toSorted((a, b) => a.place - b.place);
  if (sorted.some(({ place }, index) => place !== index + 1)) {
    faults.push(
      `The entries of <${field.value}> of <${holder.value}> have no one order. Give each a \`place\`, counted from 1, with none doubled and none left out.`,
    );
  }
  const pieces = sorted.map(({ before, text, after }) => before + text + after);
  return quad(holder, field, literal(pieces.join('')));
}

/** The entries by the field that they stand in, in the order in which the file first has each. */
function byField(entries: readonly Entry[]): readonly (readonly [Entry, ...Entry[]])[] {
  const fields = new Map<string, [Entry, ...Entry[]]>();
  for (const entry of entries) {
    const key = JSON.stringify([entry.holder.value, entry.field.value]);
    const there = fields.get(key);
    if (there === undefined) {
      fields.set(key, [entry]);
    } else {
      there.push(entry);
    }
  }
  return [...fields.values()];
}

/** Name each field that has nothing in the file to stand on, or that is there already. */
function refuseMisplaced(fields: readonly Quad[], kept: readonly Quad[], faults: string[]): void {
  // A part whose every field is in entries is only led to, and says nothing itself.
  const there = new Set(
    kept.flatMap(({ subject, object }) =>
      object.termType === 'Literal' ? [subject.value] : [subject.value, object.value],
    ),
  );
  for (const { subject, predicate } of fields) {
    if (!there.has(subject.value)) {
      faults.push(
        `<${subject.value}> has entries, and is not in this file. Put the entries into the file of what they are of, or mend their \`entryOf\`.`,
      );
    }
    if (
      kept.some(
        (one) => one.subject.value === subject.value && one.predicate.value === predicate.value,
      )
    ) {
      faults.push(
        `<${predicate.value}> of <${subject.value}> stands both whole and in entries. Take out the one or the others.`,
      );
    }
  }
}

/** Name each order of a list that stands in what this file says nothing of, such as another plan, or in two things. */
function refuseOrdersElsewhere(
  setAside: readonly Quad[],
  here: ReadonlySet<string>,
  faults: string[],
): void {
  const orders = setAside.filter(({ predicate }) => predicate.value === ORDER_IN);
  for (const { subject, object } of orders) {
    const isAlone = orders.filter((one) => one.subject.value === subject.value).length === 1;
    if (!isAlone || !here.has(object.value)) {
      faults.push(
        `\`orderIn\` of the order of a list ${shown(subject)} is to be one address, that of the plan of this file or of the part of it that holds the list, and it is \`${object.value}\`. Mend it, or put the order into the file of the plan whose list it is.`,
      );
    }
  }
}

/** Name each plan that would be set aside whole, by another type that it has. */
function refusePlans(
  setAside: readonly Quad[],
  terms: Pick<PageTerms, 'levels'>,
  faults: string[],
): void {
  for (const { subject } of levelsIn(setAside, terms)) {
    faults.push(
      `${shown(subject)} is a plan, and is also said to be an entry, a wait, what does not wait or the order of a list. Take out that other type, or give what it speaks of an address of its own.`,
    );
  }
}

/**
 * Join the entries of a file into the fields that they stand in, and set aside what is said of them.
 * A file with none comes back as it is.
 *
 * @param terms - by which a plan is known, so that none is set aside
 */
export function joinEntries(
  quads: readonly Quad[],
  terms: Pick<PageTerms, 'levels'>,
): JoinedEntries {
  const said = saidIn(quads);
  const isAside = ({ subject }: Quad): boolean => isA(said.get(subject.value) ?? [], ...ASIDE);
  const kept = quads.filter((one) => !isAside(one));
  const setAside = quads.filter(isAside);
  const faults: string[] = [];
  const ofEntries = [...said.values()].filter((own) => isA(own, ENTRY));
  const entries = ofEntries.flatMap((own) => entryIn(own, faults) ?? []);
  // An entry that cannot be read leaves a gap in its field, which would be told as a second fault.
  const fields = faults.length === 0 ? byField(entries).map((some) => fieldOf(some, faults)) : [];
  refusePlans(setAside, terms, faults);
  refuseMisplaced(fields, kept, faults);
  const here = [...kept.map(({ subject }) => subject), ...entries.map(({ holder }) => holder)];
  refuseOrdersElsewhere(setAside, new Set(here.map(({ value }) => value)), faults);
  refuseUntold(said, ofEntries.flat(), faults);
  return { quads: [...kept, ...fields], setAside, faults };
}
