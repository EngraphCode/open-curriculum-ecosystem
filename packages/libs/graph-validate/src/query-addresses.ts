/**
 * Reads the addresses that a query names, each whole, by the prefixes that it opens with.
 */

import { readQuery, type QueryPart } from './query-text.js';

/** What each prefix stands for. */
type Prefixes = ReadonlyMap<string, string>;

/** What stands before the word that says what a query is. */
interface Opening {
  readonly prefixes: Prefixes;
  /** The address that a `BASE` line gives, where there is one. */
  readonly base?: string;
  /** How many of the parts are of it. */
  readonly length: number;
}

/** Whether a part is a certain keyword, in capitals or not. The word is given in small letters. */
export const isWord = (part: QueryPart | undefined, word: string): boolean =>
  part?.kind === 'word' && part.text.toLowerCase() === word;

const inBrackets = ({ text }: QueryPart): string => text.slice(1, -1);

/** The name and the address of a `PREFIX` line that begins these parts, where one does. */
function prefixAt([word, name, address]: readonly QueryPart[]): [string, string] | undefined {
  return isWord(word, 'prefix') && name?.text.endsWith(':') === true && address?.kind === 'address'
    ? [name.text.slice(0, -1), inBrackets(address)]
    : undefined;
}

/** The address of a `BASE` line that begins these parts, where one does. */
function baseAt([word, address]: readonly QueryPart[]): string | undefined {
  return isWord(word, 'base') && address?.kind === 'address' ? inBrackets(address) : undefined;
}

/** Read the opening of a query from its parts without the asides. A prefix is what it was last declared to be. */
export function readOpening(code: readonly QueryPart[]): Opening {
  const prefixes = new Map<string, string>();
  let last: string | undefined;
  let length = 0;
  for (;;) {
    const parts = code.slice(length, length + 3);
    const prefix = prefixAt(parts);
    const base = baseAt(parts);
    if (prefix !== undefined) {
      prefixes.set(...prefix);
      length += 3;
    } else if (base !== undefined) {
      last = base;
      length += 2;
    } else {
      return { prefixes, length, ...(last !== undefined && { base: last }) };
    }
  }
}

/**
 * The whole address that a part of a query stands for, where it stands for one. A name whose prefix is
 * not declared stays as it is written, and so is no address that anybody declares.
 */
export function addressOf(part: QueryPart, prefixes: Prefixes): string | undefined {
  const { kind, text } = part;
  if (kind === 'address') {
    return inBrackets(part);
  }
  const at = kind === 'word' && !text.startsWith('_:') ? text.indexOf(':') : -1;
  return at === -1
    ? undefined
    : (prefixes.get(text.slice(0, at)) ?? text.slice(0, at + 1)) + text.slice(at + 1);
}

/** Every address that these parts of a query name. */
export function addressesIn(parts: readonly QueryPart[], prefixes: Prefixes): ReadonlySet<string> {
  return new Set(
    parts.flatMap((part) => {
      const address = addressOf(part, prefixes);
      return address === undefined ? [] : [address];
    }),
  );
}

/**
 * Every address that a query names, each whole. What stands in a comment, in a text or in a `PREFIX`
 * line is none. The address of a `BASE` line is one, since what is written by it cannot be told here.
 */
export function addressesOf(query: string): ReadonlySet<string> {
  const code = readQuery(query).filter(({ kind }) => kind !== 'aside');
  const { prefixes, base, length } = readOpening(code);
  const named = addressesIn(code.slice(length), prefixes);
  return base === undefined ? named : new Set([base, ...named]);
}
