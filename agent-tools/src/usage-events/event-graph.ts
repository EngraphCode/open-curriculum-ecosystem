/**
 * An event as a graph, read as JSON-LD with the ontology's context.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { JsonLdContext } from '@oaknational/graph-core/jsonld';
import type { Quad } from '@oaknational/graph-core/term';
import { parseJsonLdCompatible } from '@oaknational/graph-ingest/jsonld-compatible';
import { ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import { getJsonValue, isJsonObject } from '../core/json.js';
import type { CouldNotRunError } from '../plans/command-result.js';
import { couldNotCheck } from './could-not-check.js';
import type { EventFields } from './read-event.js';
import { EVENT_BASE, HELD_IN } from './vocabulary.js';

/** How an identifier and a word are written: letters and digits, with single spaces or hyphens between. */
const PLAIN = /^[A-Za-z0-9]+(?:[ -][A-Za-z0-9]+)*$/;

/**
 * The fields whose value becomes an address, identifiers and words, as the
 * context itself has them.
 */
function addressesIn(context: JsonLdContext): ReadonlySet<string> {
  return new Set(
    typeSafeEntries(context)
      .filter(
        ([, term]) =>
          term === '@type' || (isJsonObject(term) && getJsonValue(term, '@type') === '@vocab'),
      )
      .map(([field]) => String(field)),
  );
}

/** Whether a value is written as an identifier or a word is, though it may be neither. */
export function isPlain(value: unknown): boolean {
  return typeof value === 'string' && PLAIN.test(value);
}

/**
 * The fields, so that JSON-LD makes no wrong value into a right one.
 *
 * - It makes several spellings into one address: a whole address, or `./` before
 *   an identifier, would pass as the identifier itself. Such a value is left out,
 *   and the rules refuse a field that has no statement. A list is no address:
 *   what `not_known` may name was settled before.
 * - It writes a number such as `1e-7` as the whole number 0. One that is not
 *   whole is given as text, and the rules refuse a text where a number belongs.
 */
function withNoneMended<T>(fields: T, addresses: ReadonlySet<string>) {
  return Object.fromEntries(
    typeSafeEntries(fields)
      .filter(([key, value]) => !addresses.has(key) || Array.isArray(value) || isPlain(value))
      .map(([key, value]) => [
        key,
        typeof value === 'number' && !Number.isInteger(value) ? String(value) : value,
      ]),
  );
}

/**
 * Make the graph of one event, with a statement of the file that it is kept in.
 *
 * @param path - The file, from the folder of all events. An error names it, and
 *   nothing that the event holds.
 */
export async function toGraph(
  event: EventFields,
  path: string,
  context: JsonLdContext,
): Promise<Result<readonly Quad[], CouldNotRunError>> {
  const addresses = addressesIn(context);
  const parsed = await parseJsonLdCompatible({
    ...withNoneMended(event, addresses),
    tokens: event.tokens.map((entry) => withNoneMended(entry, addresses)),
    '@context': context,
  });
  if (!parsed.ok) {
    return couldNotCheck(path, `no graph could be made of it (${parsed.error.kind})`);
  }
  const heldIn = quad(
    namedNode(`${EVENT_BASE}${String(event.id)}`),
    namedNode(HELD_IN),
    literal(path),
  );
  return ok([...parsed.value.dataset, heldIn]);
}
