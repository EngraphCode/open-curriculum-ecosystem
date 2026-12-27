/**
 * Finds the words that a finding quotes in the text that they come from.
 *
 * @remarks
 * Only words, numbers and signs of quantity are compared, so line wraps, comment and quotation
 * marks, dashes, emphasis, link addresses, capital letters and end punctuation make no difference.
 *
 * @packageDocumentation
 */

import type { LineRange } from './split-text.js';

interface Word {
  readonly word: string;
  readonly line: number;
}

/** Where a quotation stands: `from` and `to` count words, and `to` is excluded. */
interface Place {
  readonly from: number;
  readonly to: number;
  readonly firstLine: number;
  readonly lastLine: number;
}

/** Found word for word, found with some words altered, or not in the text. */
export type Quotation =
  | ({ readonly state: 'found' } & Place)
  | ({
      readonly state: 'altered';
      /** The words quoted that the text does not have there. */
      readonly differs: readonly string[];
      /** The words that the text has there and the quotation leaves out. */
      readonly leftOut: readonly string[];
    } & Place)
  | { readonly state: 'missing' };

/** The share of the words quoted that must stand together for a quotation to be an altered one. */
const ALTERED_SHARE = 0.7;

/** The words of a text, each with its line, counted from 1. */
export function wordsOf(text: string): readonly Word[] {
  return text.split('\n').flatMap((line, i) => {
    const plain = line
      .replaceAll(/<!--|--!?>|[-=]>|^\s*>+/g, ' ')
      .replaceAll(/\]\([^()\s]*\)/g, ']')
      .toLowerCase();
    return [...plain.matchAll(/[\p{L}\p{N}]+|[<>≤≥=%£$€]/gu)].map(([word]) => ({
      word,
      line: i + 1,
    }));
  });
}

function placeAt(source: readonly Word[], from: number, length: number): Place {
  const to = Math.min(from + length, source.length);
  return {
    from,
    to,
    firstLine: source[from]?.line ?? 0,
    lastLine: source[to - 1]?.line ?? 0,
  };
}

/** The words of one list that another does not have, or has fewer times. */
function lackingFrom(words: readonly string[], other: readonly string[]): readonly string[] {
  const left = new Map<string, number>();
  for (const word of other) {
    left.set(word, (left.get(word) ?? 0) + 1);
  }
  return words.filter((word) => {
    const count = left.get(word) ?? 0;
    left.set(word, count - 1);
    return count <= 0;
  });
}

/** The stretch of the text that differs least from the quotation: it may be shorter or longer. */
function closest(quoted: readonly string[], source: readonly Word[]): Quotation {
  const most = quoted.length * (1 - ALTERED_SHARE);
  const slack = Math.ceil(most);
  const words = source.map(({ word }) => word);
  let best: Quotation = { state: 'missing' };
  let fewest = Infinity;
  for (let from = 0; from < words.length; from += 1) {
    const longest = words.slice(from, from + quoted.length + slack);
    const possible = lackingFrom(quoted, longest).length <= most;
    for (let less = 0; possible && less <= Math.min(2 * slack, longest.length - 1); less += 1) {
      const stretch = longest.slice(0, longest.length - less);
      const differs = lackingFrom(quoted, stretch);
      const leftOut = lackingFrom(stretch, quoted);
      if (differs.length <= most && differs.length + leftOut.length < fewest) {
        fewest = differs.length + leftOut.length;
        best = { state: 'altered', differs, leftOut, ...placeAt(source, from, stretch.length) };
      }
    }
  }
  return best;
}

/**
 * Find one quotation in a text.
 *
 * @param quote - The words quoted.
 * @param source - The words of the text, from {@link wordsOf}.
 * @param within - The lines to prefer where the words stand in more than one place.
 */
export function locateQuotation(
  quote: string,
  source: readonly Word[],
  within: readonly LineRange[] = [],
): Quotation {
  const quoted = wordsOf(quote).map(({ word }) => word);
  if (quoted.length === 0) {
    return { state: 'missing' };
  }
  const places = source.flatMap((_, from) =>
    quoted.every((word, i) => source[from + i]?.word === word)
      ? [placeAt(source, from, quoted.length)]
      : [],
  );
  const inside = places.find((place) =>
    within.some(({ first, last }) => place.firstLine >= first && place.lastLine <= last),
  );
  const place = inside ?? places[0];
  return place === undefined ? closest(quoted, source) : { state: 'found', ...place };
}
