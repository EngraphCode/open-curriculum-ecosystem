/**
 * The words that an author types, as the JSON-LD context gives them.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import {
  getJsonValue,
  isJsonObject,
  parseJsonTextResult,
  type JsonObject,
} from '../../core/json.js';

/** The text of the context is no JSON object with an `@context`. */
export interface ContextError {
  readonly name: 'bad-context';
  readonly message: string;
  readonly cause?: Error;
}

/** The words of the `@context` that an object holds, where it holds one. */
function wordsIn(holder: unknown): JsonObject | undefined {
  const words = isJsonObject(holder) ? getJsonValue(holder, '@context') : undefined;
  return isJsonObject(words) ? words : undefined;
}

/** Read the outermost words of the context. */
export function readContext(text: string): Result<JsonObject, ContextError> {
  const json = parseJsonTextResult(text, 'The context');
  if (!json.ok) {
    return err({ name: 'bad-context', message: json.error.message, cause: json.error });
  }
  const words = wordsIn(json.value);
  return words === undefined
    ? err({ name: 'bad-context', message: 'The context is no JSON object with an @context.' })
    : ok(words);
}

/** The word for a term, with what the context says of it. */
export function wordOf(term: string, words: JsonObject): readonly [string, unknown] | undefined {
  return typeSafeEntries(words).find(
    ([, said]) => (isJsonObject(said) ? getJsonValue(said, '@id') : said) === term,
  );
}

/** The words that hold inside a field: its own come first, and hide those outside. */
export function wordsInside(term: string, words: JsonObject): JsonObject {
  const own = wordsIn(wordOf(term, words)?.[1]);
  return { ...own, ...words, ...own };
}
