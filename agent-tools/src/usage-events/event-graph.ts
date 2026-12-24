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

import type { CouldNotRunError } from '../plans/command-result.js';
import { couldNotCheck } from './could-not-check.js';
import type { EventFields } from './read-event.js';
import { EVENT_BASE, HELD_IN } from './vocabulary.js';

/** How an identifier and a word are written: letters and digits, with single spaces or hyphens between. */
const PLAIN = /^[A-Za-z0-9]+(?:[ -][A-Za-z0-9]+)*$/;

/** The fields whose value becomes an address: identifiers and words. */
const ADDRESSES: ReadonlySet<string> = new Set([
  'type',
  'serves',
  'run',
  'role',
  'started_by',
  'continues',
  'effort',
  'host',
  'harness',
  'ended',
  'counts',
] satisfies readonly (keyof EventFields | keyof EventFields['tokens'][number])[]);

/** Whether a value is written as an identifier or a word is, though it may be neither. */
export function isPlain(value: unknown): boolean {
  return typeof value === 'string' && PLAIN.test(value);
}

/**
 * The fields, without an identifier or a word that is not written as one.
 *
 * JSON-LD makes several spellings into one address: a whole address, or `./`
 * before an identifier, would pass as the identifier itself. A value left out
 * leaves no statement, and the rules refuse a field that has none.
 */
function withoutOddAddresses<T>(fields: T) {
  return Object.fromEntries(
    typeSafeEntries(fields).filter(([key, value]) => !ADDRESSES.has(key) || isPlain(value)),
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
  const parsed = await parseJsonLdCompatible({
    ...withoutOddAddresses(event),
    tokens: event.tokens.map(withoutOddAddresses),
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
