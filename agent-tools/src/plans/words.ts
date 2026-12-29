/**
 * The word that the writer of a plan types for a property, which is not always the
 * property's own name.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import { getJsonValue, isJsonObject, parseJsonTextResult } from '../core/json.js';
import { standsFor, wordInAnotherForm } from './context-form.js';
import type { OntologyError } from './read-turtle.js';

/** The terms of the context that a text or a term holds, each with its definition. */
function termsIn(holder: unknown): readonly (readonly [string, unknown])[] {
  const context = isJsonObject(holder) ? getJsonValue(holder, '@context') : undefined;
  return isJsonObject(context) ? typeSafeEntries(context) : [];
}

/** The address that a term of a context stands for, where it has one. */
function addressOf(definition: unknown): string | undefined {
  const address = standsFor(definition);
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

/** The words of a JSON-LD context that stand for an address. */
const addressedTerms = (contextText: string): readonly Term[] =>
  definitionsIn(contextText).flatMap(([word, definition]) => {
    const address = addressOf(definition);
    const base = baseOf(definition);
    return address === undefined
      ? []
      : [base === undefined ? { word, address } : { word, address, base }];
  });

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

/** A field, as the context has it. */
export interface Field {
  readonly word: string;
  /** What JSON-LD takes the field's text for: an address, one of some words, or the type of a value. */
  readonly type?: string;
  /** What the addresses in it are typed without. */
  readonly base?: string;
  /** The word for each address that the field itself has words for. */
  readonly values: ReadonlyMap<string, string>;
}

/** The word of each address that a term's own context has one for. */
const ownWords = (definition: unknown): ReadonlyMap<string, string> =>
  new Map(
    termsIn(definition).flatMap(([word, inner]): readonly [string, string][] => {
      const address = addressOf(inner);
      return address === undefined || word.startsWith('@') ? [] : [[address, word]];
    }),
  );

/** The fields of a JSON-LD context, at any depth, by the address of each, in the order of the context. */
export function fieldsOf(contextText: string): ReadonlyMap<string, Field> {
  const fields = new Map<string, Field>();
  for (const [word, definition] of definitionsIn(contextText)) {
    const address = addressOf(definition);
    if (address === undefined || fields.has(address)) {
      continue;
    }
    const type = isJsonObject(definition) ? getJsonValue(definition, '@type') : undefined;
    const base = baseOf(definition);
    fields.set(address, {
      word,
      ...(typeof type === 'string' && { type }),
      ...(base !== undefined && { base }),
      values: ownWords(definition),
    });
  }
  return fields;
}

/** What the names typed under a field are typed without, by the address of the field. */
export const basesOf = (contextText: string): ReadonlyMap<string, string> =>
  new Map(
    addressedTerms(contextText).flatMap(({ address, base }): readonly [string, string][] =>
      base === undefined ? [] : [[address, base]],
    ),
  );

/** Refuse a context that gives one address two words, or a word in a form that would hide that it does. */
export function oneWordEach(contextText: string): Result<undefined, OntologyError> {
  const json = parseJsonTextResult(contextText, 'the context');
  const context = json.ok && isJsonObject(json.value) && getJsonValue(json.value, '@context');
  const strange = wordInAnotherForm(context);
  if (strange !== undefined) {
    return err({
      name: 'bad-context',
      message: `The context defines \`${strange}\` in a form that is not read here. Give the word a whole address, such as \`https://example.org/terms#name\`, and no other word, prefix, vocabulary or list of contexts in its place.`,
    });
  }
  const words = new Map<unknown, string>();
  for (const [word, definition] of definitionsIn(contextText)) {
    const address = standsFor(definition);
    const known = words.get(address) ?? word;
    if (known !== word) {
      return err({
        name: 'word-twice',
        message: `The context has two words for ${String(address)}: \`${known}\` and \`${word}\`. Give it one word, wherever it stands.`,
      });
    }
    words.set(address, word);
  }
  return ok(undefined);
}
