/**
 * The front matter of a page, said in Turtle: each field by its property, and each part by its address.
 *
 * @packageDocumentation
 */

import { isMap, isScalar, isSeq, type Scalar, type YAMLMap } from 'yaml';

import { givesPlace } from '../../turtle-order.js';
import { PLAN_BASE } from '../../vocabulary.js';
import {
  addressIn,
  baseIn,
  scopeOf,
  topScope,
  typed,
  typeIn,
  unknownTerm,
  type Scope,
} from './turtle-names.js';
import { say, sayProse, type Writing } from './writing.js';

const NUMBER = /^[+-]?\d+(?:\.\d+)?$/u;
const WHOLE_ADDRESS = /^[a-z]+:\/\//u;

/** A field as it is typed, with the words in force where it stands. */
interface FieldOfPage {
  readonly word: string;
  readonly value: unknown;
  readonly scope: Scope;
}

/** A value as it was typed, or nothing where there is none. */
function wordsOf({ value, source }: Scalar): string | undefined {
  if (typeof value === 'string') {
    return value;
  }
  return typeof value === 'number' || typeof value === 'boolean'
    ? (source ?? String(value))
    : undefined;
}

/** A value for which the context names no type. */
const plain = ({ value }: Scalar, words: string): string =>
  typeof value === 'boolean' || (typeof value === 'number' && NUMBER.test(words))
    ? words
    : JSON.stringify(words);

/** A value with no part in it, as Turtle has it. */
function valueOf(scalar: Scalar, definition: unknown, { lost }: Writing): readonly string[] {
  const words = wordsOf(scalar);
  if (words === undefined) {
    lost.add('a field with no value');
    return [];
  }
  const type = typeIn(definition);
  if (type === '@id') {
    return [typed(WHOLE_ADDRESS.test(words) ? words : baseIn(definition) + words)];
  }
  if (type === '@vocab') {
    return [typed(addressIn(scopeOf(definition).get(words)) ?? unknownTerm(words))];
  }
  return [type === undefined ? plain(scalar, words) : `${JSON.stringify(words)}^^<${type}>`];
}

/** The address of a part by its id. One with none is a part with no address in Turtle too. */
export function partAt(fields: YAMLMap, writing: Writing): string {
  const id = fields.get('id', true);
  const words = isScalar(id) ? wordsOf(id) : undefined;
  if (words === undefined) {
    writing.blanks += 1;
    return `_:part${String(writing.blanks)}`;
  }
  return typed(PLAN_BASE + words);
}

/** The one text of a field of prose, where it has one and its holder can be named by an entry. */
function proseIn(
  property: string,
  items: readonly unknown[],
  subject: string,
  { prose }: Writing,
): string | undefined {
  const [only, ...more] = items;
  const text = isScalar(only) && typeof only.value === 'string' ? only.value.trim() : '';
  const isProse = prose.has(property) && more.length === 0 && !subject.startsWith('_:');
  return isProse && text !== '' ? text : undefined;
}

/** Say of each part what it holds, and its place where only the layout of the page says it. */
function sayParts(
  writing: Writing,
  property: string,
  parts: readonly (readonly [string, YAMLMap])[],
  scope: Scope,
): void {
  for (const [index, [part, fields]] of parts.entries()) {
    say(writing, part, '', []);
    if (parts.length > 1 && !givesPlace(property) && !fields.has('place')) {
      say(writing, part, 'p:place', [String(index + 1)]);
    }
    sayFields(writing, part, fields, scope);
  }
}

function sayField(writing: Writing, subject: string, { word, value, scope }: FieldOfPage): void {
  const definition = scope.get(word);
  const property = addressIn(definition) ?? unknownTerm(word);
  const items: readonly unknown[] = isSeq(value) ? value.items : [value];
  if (items.length === 0) {
    say(writing, subject, 'p:leftEmpty', [JSON.stringify(word)]);
    return;
  }
  const text = proseIn(property, items, subject, writing);
  if (text !== undefined) {
    sayProse(writing, subject, property, text);
    return;
  }
  const parts: (readonly [string, YAMLMap])[] = [];
  const values = items.flatMap((item) => {
    if (isMap(item)) {
      const part = partAt(item, writing);
      parts.push([part, item]);
      return [part];
    }
    return isScalar(item) ? valueOf(item, definition, writing) : [];
  });
  say(writing, subject, typed(property), values);
  sayParts(writing, property, parts, new Map([...scope, ...scopeOf(definition)]));
}

/** Say of a thing what it is. */
function sayType(writing: Writing, subject: string, value: unknown): void {
  const top = topScope(writing.terms.context);
  const types = (isSeq(value) ? value.items : [value]).flatMap((one) =>
    isScalar(one) ? (wordsOf(one) ?? []) : [],
  );
  say(
    writing,
    subject,
    'a',
    types.map((type) => typed(addressIn(top.get(type)) ?? unknownTerm(type))),
  );
}

/** Say all the fields of a plan or of a part. */
export function sayFields(
  writing: Writing,
  subject: string,
  { items }: YAMLMap,
  scope: Scope,
): void {
  for (const { key, value } of items) {
    const word = isScalar(key) ? (wordsOf(key) ?? 'null') : 'aKeyOfParts';
    if (word === 'type') {
      sayType(writing, subject, value);
    } else if (word !== 'id') {
      sayField(writing, subject, { word, value, scope });
    }
  }
}
