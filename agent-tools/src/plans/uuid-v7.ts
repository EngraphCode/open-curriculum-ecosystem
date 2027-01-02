/**
 * The ids of plans, and the versions of their texts.
 *
 * Both are UUIDs of version 7. A version carries the mark of the text that it is a version
 * of, in the 60 bits that the form leaves to chance after its two fixed groups: so a text that
 * has changed under its version can be told from the two alone.
 *
 * @packageDocumentation
 */

import { PLAN_BASE } from './vocabulary.js';

/** What an id is made from: the time, and a source of chance. */
export interface Mint {
  /** The time in milliseconds since 1970. */
  readonly now: number;
  /** Hexadecimal digits by chance, as many as are asked for. */
  readonly digits: (count: number) => string;
}

const TIME_DIGITS = 12;

/** Version 7, in lower case alone, since an address in upper case is another address. */
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;

/** Whether an address is the base of all that plans and goals name, and then an id with nothing after it. */
export const isIdAddress = (address: string): boolean =>
  address.startsWith(PLAN_BASE) && ID.test(address.slice(PLAN_BASE.length));

/** The mark, in the digits of an id after its fourth hyphen and after the one digit that is fixed. */
const MARK = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-8([0-9a-f]{3})-([0-9a-f]{12})$/u;

/** How each id begins that is made at a time. The beginnings are in the order of the times. */
export function beginningOfId(now: number): string {
  const time = now.toString(16).padStart(TIME_DIGITS, '0');
  return `${time.slice(0, 8)}-${time.slice(8)}`;
}

/** A version of a text, from the mark of the text. */
export function versionOf(mark: string, { now, digits }: Mint): string {
  return `${beginningOfId(now)}-7${digits(3)}-8${mark.slice(0, 3)}-${mark.slice(3)}`;
}

/** A new id. */
export function newId(mint: Mint): string {
  return versionOf(mint.digits(15), mint);
}

/** The mark that a version carries, or nothing where it is no version of a text. */
export function markIn(version: string): string | undefined {
  const [, first, rest] = MARK.exec(version) ?? [];
  return first === undefined || rest === undefined ? undefined : `${first}${rest}`;
}
