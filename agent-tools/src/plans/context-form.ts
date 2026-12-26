/**
 * The one form in which the context of the ontology may define a word: with a whole address, or with
 * a name that JSON-LD itself has.
 *
 * JSON-LD has shorter forms too: a word defined by another word, a prefix, a vocabulary, a list of
 * contexts, one that is imported. Each can give an address a second word that a comparison of
 * addresses does not see, so whatever is not named here is refused.
 *
 * @packageDocumentation
 */

import { typeSafeEntries, typeSafeKeys } from '@oaknational/type-helpers';

import { getJsonValue, isJsonObject } from '../core/json.js';

/** What a context may hold beside its words. */
const SETTINGS: ReadonlySet<string> = new Set(['@version', '@base']);
/** What JSON-LD itself has a name for, and a word may stand for. */
const OWN_NAMES: ReadonlySet<string> = new Set(['@id', '@type', '@nest']);
/** What the definition of a word may hold. No `@container`: with some, the loader drops the typed keys of a map in silence. */
const DEFINING: ReadonlySet<string> = new Set(['@id', '@type', '@context']);

/** One that ends in a mark that parts an address would be a prefix, after which an author could type any name. */
const WHOLE_ADDRESS = /^[a-z][a-z0-9+.-]*:\/\/\S*[^\s:/?#[\]@]$/iu;

/** What a word stands for, as the context has it: an address, or a name of JSON-LD's own. */
export const standsFor = (definition: unknown): unknown =>
  isJsonObject(definition) ? getJsonValue(definition, '@id') : definition;

const isWhole = (address: unknown): boolean =>
  typeof address === 'string' && (OWN_NAMES.has(address) || WHOLE_ADDRESS.test(address));

function isDefinition(word: string, definition: unknown): boolean {
  if (word.startsWith('@')) {
    return SETTINGS.has(word);
  }
  const isKnown =
    !isJsonObject(definition) || typeSafeKeys(definition).every((key) => DEFINING.has(key));
  return !word.includes(':') && isKnown && isWhole(standsFor(definition));
}

/** Find the first word, at any depth, that is defined in another form. */
export function wordInAnotherForm(context: unknown): string | undefined {
  if (!isJsonObject(context)) {
    return undefined;
  }
  for (const [word, definition] of typeSafeEntries(context)) {
    const inner = isJsonObject(definition) ? getJsonValue(definition, '@context') : undefined;
    if (!isDefinition(word, definition) || (inner !== undefined && !isJsonObject(inner))) {
      return word;
    }
    const deeper = wordInAnotherForm(inner);
    if (deeper !== undefined) {
      return deeper;
    }
  }
  return undefined;
}
