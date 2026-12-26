/**
 * The word that the writer of a plan types for a property, which is not always the
 * property's own name.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import { getJsonValue, isJsonObject, parseJsonTextResult } from '../core/json.js';
import type { OntologyError } from './read-turtle.js';

/** The terms of the context that a text or a term holds, each with its definition. */
function termsIn(holder: unknown): readonly (readonly [string, unknown])[] {
  const context = isJsonObject(holder) ? getJsonValue(holder, '@context') : undefined;
  return isJsonObject(context) ? typeSafeEntries(context) : [];
}

/** The address that a term of a context stands for, where it has one. */
function addressOf(definition: unknown): string | undefined {
  const address = isJsonObject(definition) ? getJsonValue(definition, '@id') : definition;
  return typeof address === 'string' && !address.startsWith('@') ? address : undefined;
}

/** A term of a context that stands for an address. */
interface Term {
  readonly word: string;
  readonly address: string;
  /** What the addresses under it start with, where they are typed without that. */
  readonly base?: string;
}

/** The address that the names under a term are typed without. */
function baseOf(definition: unknown): string | undefined {
  const context = isJsonObject(definition) ? getJsonValue(definition, '@context') : undefined;
  const base = isJsonObject(context) ? getJsonValue(context, '@base') : undefined;
  return typeof base === 'string' ? base : undefined;
}

/** The terms of a JSON-LD context that stand for an address, at any depth, the outermost first. */
function addressedTerms(contextText: string): readonly Term[] {
  const json = parseJsonTextResult(contextText, 'the context');
  const terms: Term[] = [];
  const waiting: unknown[] = [json.ok ? json.value : undefined];
  for (const holder of waiting) {
    for (const [word, definition] of termsIn(holder)) {
      const address = addressOf(definition);
      if (address !== undefined && !word.startsWith('@')) {
        const base = baseOf(definition);
        terms.push(base === undefined ? { word, address } : { word, address, base });
      }
      waiting.push(definition);
    }
  }
  return terms;
}

/**
 * The terms of a JSON-LD context, at any depth, by the address that each stands for.
 * Where two terms stand for one address, the outermost is given.
 *
 * A text that holds no context has no words. The loader is the one that refuses it.
 */
export const wordsOf = (contextText: string): ReadonlyMap<string, string> =>
  new Map(
    addressedTerms(contextText)
      .map(({ address, word }) => [address, word] as const)
      .toReversed(),
  );

/** What the names typed under a field are typed without, by the address of the field. */
export const basesOf = (contextText: string): ReadonlyMap<string, string> =>
  new Map(
    addressedTerms(contextText).flatMap(({ address, base }): readonly [string, string][] =>
      base === undefined ? [] : [[address, base]],
    ),
  );

/** Refuse a context that has two words for one address, of which only one would be looked at. */
export function oneWordEach(contextText: string): Result<undefined, OntologyError> {
  const words = wordsOf(contextText);
  const other = addressedTerms(contextText).find(
    ({ address, word }) => words.get(address) !== word,
  );
  return other === undefined
    ? ok(undefined)
    : err({
        name: 'word-twice',
        message: `The context has two words for ${other.address}: \`${words.get(other.address) ?? ''}\` and \`${other.word}\`. Give it one word, wherever it stands.`,
      });
}
