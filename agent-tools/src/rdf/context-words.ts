/**
 * The words that a JSON-LD context has for addresses.
 *
 * @packageDocumentation
 */

import { typeSafeEntries } from '@oaknational/type-helpers';

import { getJsonValue, isJsonObject, parseJsonTextResult } from '../core/json.js';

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

/** The words of a JSON-LD context, at any depth, each with its definition, the outermost first. */
function definitionsIn(contextText: string): readonly (readonly [string, unknown])[] {
  const json = parseJsonTextResult(contextText, 'the context');
  const found: (readonly [string, unknown])[] = [];
  const waiting: unknown[] = [json.ok ? json.value : undefined];
  for (const holder of waiting) {
    const terms = termsIn(holder);
    found.push(...terms.filter(([word]) => !word.startsWith('@')));
    waiting.push(...terms.map(([, definition]) => definition));
  }
  return found;
}

/**
 * The terms of a JSON-LD context, at any depth, by the address that each stands for.
 * Where two terms stand for one address, the outermost is given.
 *
 * A text that holds no context has no words. The JSON-LD processor is the one that refuses it.
 */
export const wordsOf = (contextText: string): ReadonlyMap<string, string> =>
  new Map(
    definitionsIn(contextText)
      .flatMap(([word, definition]): readonly (readonly [string, string])[] => {
        const address = addressOf(definition);
        return address === undefined ? [] : [[address, word]];
      })
      .toReversed(),
  );
