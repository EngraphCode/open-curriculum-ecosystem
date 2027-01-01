/**
 * The address of each word of a page, by the context, and how it is typed in Turtle.
 *
 * @packageDocumentation
 */

import { typeSafeEntries } from '@oaknational/type-helpers';

import { getJsonValue, isJsonObject, parseJsonTextResult } from '../../../core/json.js';
import { PLAN, PLAN_BASE, VERSION_BASE } from '../../vocabulary.js';

/** The words that are in force at a place of a page, each with its definition in the context. */
export type Scope = ReadonlyMap<string, unknown>;

const SAFE = /^[A-Za-z0-9-]*[A-Za-z0-9]$/u;
/** The signs that no address in Turtle may have. */
const NOT_IN_ADDRESS = /[\s<>"{}|^`\\]/gu;

/** What the files open with. */
export const PREFIXES = `@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
@prefix v: <${VERSION_BASE}> .
`;

/** The longest start first, since one of them starts with another. */
const SHORT = [
  ['v:', VERSION_BASE],
  ['p:', PLAN],
  [':', PLAN_BASE],
] as const;

/** An address as Turtle has it, by a prefix where it can be. */
export function typed(address: string): string {
  const [prefix, base] = SHORT.find(([, start]) => address.startsWith(start)) ?? ['', ''];
  const name = address.slice(base.length);
  return prefix !== '' && !name.startsWith('-') && SAFE.test(name)
    ? prefix + name
    : `<${address.replaceAll(NOT_IN_ADDRESS, (sign) => encodeURIComponent(sign))}>`;
}

/** The address of a word that the context does not have: what the word would be called as a term. */
export function unknownTerm(word: string): string {
  const [first = '', ...more] = word.slice(word.indexOf(':') + 1).split(/[\s_]+/u);
  const name = first + more.map((one) => one.slice(0, 1).toUpperCase() + one.slice(1)).join('');
  return word.includes('://') ? word : PLAN + name;
}

/** The words that a term of the context, or the context as a whole, brings into force. */
export function scopeOf(holder: unknown): Scope {
  const context = isJsonObject(holder) ? getJsonValue(holder, '@context') : undefined;
  return new Map(isJsonObject(context) ? typeSafeEntries(context) : []);
}

/** The words that are in force at the top of a page. */
export function topScope(contextText: string): Scope {
  const json = parseJsonTextResult(contextText, 'the context');
  return scopeOf(json.ok ? json.value : undefined);
}

/** The address that a definition gives its word. */
export function addressIn(definition: unknown): string | undefined {
  const id = isJsonObject(definition) ? getJsonValue(definition, '@id') : definition;
  return typeof id === 'string' && !id.startsWith('@') ? id : undefined;
}

/** What a definition says that the value of its word is. */
export function typeIn(definition: unknown): string | undefined {
  const type = isJsonObject(definition) ? getJsonValue(definition, '@type') : undefined;
  return typeof type === 'string' ? type : undefined;
}

/** What the addresses under a word are typed without. */
export function baseIn(definition: unknown): string {
  const base = scopeOf(definition).get('@base');
  return typeof base === 'string' ? base : PLAN_BASE;
}
