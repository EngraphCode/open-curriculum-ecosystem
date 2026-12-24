/**
 * The word that the writer of a plan types for a property, which is not always the
 * property's own name.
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

/**
 * The terms of a JSON-LD context, at any depth, by the address that each stands for.
 * Where two terms stand for one address, the outermost is given.
 *
 * A text that holds no context has no words. The loader is the one that refuses it.
 */
export function wordsOf(contextText: string): ReadonlyMap<string, string> {
  const json = parseJsonTextResult(contextText, 'the context');
  const words = new Map<string, string>();
  const waiting: unknown[] = [json.ok ? json.value : undefined];
  for (const holder of waiting) {
    for (const [word, definition] of termsIn(holder)) {
      const address = addressOf(definition);
      if (address !== undefined && !word.startsWith('@') && !words.has(address)) {
        words.set(address, word);
      }
      waiting.push(definition);
    }
  }
  return words;
}
