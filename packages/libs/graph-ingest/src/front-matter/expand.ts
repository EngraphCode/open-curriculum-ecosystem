/**
 * The one place where a plan meets the JSON-LD processor.
 *
 * Expansion turns each key and each word into its address. The processor's
 * safe mode refuses a key that the context lacks. It is silent about a list
 * that will leave no statement, about text that cannot be an address, and about
 * a date that there is not, so the expanded form is read for each.
 *
 * @packageDocumentation
 */

import {
  jsonLdFailureMessage,
  noRemoteDocumentLoader,
  type JsonLdContext,
  type JsonLdDocument,
  type JsonLdObject,
} from '@oaknational/graph-core/jsonld';
import { err, ok, type Result } from '@oaknational/result';
// The default import is the one plain `node` can link: jsonld is CommonJS. It is
// spelled in braces because `import jsonld from 'jsonld'` makes
// `import-x/no-named-as-default-member` warn at each use of a `jsonld` member.
import { default as jsonld } from 'jsonld';

import { toError } from '../to-error.js';
import { unrealDate } from './real-dates.js';
import type { FrontMatterMap, FrontMatterNode } from './types.js';

/** What every file is expanded with. */
export interface PlanContext {
  readonly context: JsonLdContext;
  readonly base: string;
}

export interface ExpandedPlan {
  readonly document: JsonLdDocument;
  /** Every address that the plan holds, its own among them. */
  readonly addresses: ReadonlySet<string>;
  /** What the graph would not show, or would show and cannot be. */
  readonly losses: ReadonlySet<Loss>;
}

/** An empty list; a word that was made into no address; a date, or a date and time, that there is not; a time with no zone. */
export type Loss = 'list' | 'word' | 'date' | 'time' | 'zone';

export interface ExpandFailure {
  readonly message: string;
  /** The key that the context lacks, where that is the fault. */
  readonly unknownKey?: string;
  /** True where the fault is a word that can be made into no address. */
  readonly losesAWord: boolean;
  readonly cause: Error;
}

type Json = string | number | boolean | Json[] | JsonMap;

interface JsonMap {
  [key: string]: Json;
}

const OPTIONS = { documentLoader: noRemoteDocumentLoader, safe: true };

/** Expand the fields of one plan, with what the program adds, if anything. */
export async function expandPlan(
  id: string,
  fields: FrontMatterMap,
  { context, base }: PlanContext,
  added: Readonly<JsonMap> = {},
): Promise<Result<ExpandedPlan, ExpandFailure>> {
  const plan = {
    ...toJson(fields),
    ...added,
    '@context': [context, { '@base': `${base}${id}` }],
  };
  try {
    const document = await jsonld.expand(plan, OPTIONS);
    const found = { addresses: new Set<string>(), losses: new Set<Loss>() };
    for (const node of document) {
      readExpanded(node, '', found);
    }
    return ok({ document, ...found });
  } catch (error) {
    return err(failureOf(error));
  }
}

function toJson(node: FrontMatterMap): JsonMap {
  return Object.fromEntries(node.fields.map(({ key, value }) => [key, valueToJson(value)]));
}

function valueToJson(node: FrontMatterNode): Json {
  if (node.kind === 'scalar') {
    return node.value;
  }
  return node.kind === 'list' ? node.items.map(valueToJson) : toJson(node);
}

/** Collect the addresses, and what the graph would lose. */
function readExpanded(
  value: unknown,
  key: string,
  found: { readonly addresses: Set<string>; readonly losses: Set<Loss> },
): void {
  if (typeof value === 'string' && (key === '@id' || key === '@type')) {
    found.addresses.add(value);
  }
  const loss = lossOf(value, key);
  if (loss !== undefined) {
    found.losses.add(loss);
  }
  for (const [name, held] of membersOf(value, key)) {
    readExpanded(held, name, found);
  }
}

function lossOf(value: unknown, key: string): Loss | undefined {
  // An `@list` keeps an empty list. Under any other key it leaves no statement.
  if (Array.isArray(value) && value.length === 0 && key !== '@list') {
    return 'list';
  }
  if (value === null && key === '@id') {
    return 'word';
  }
  return isJsonLdObject(value) ? unrealDate(value['@type'], value['@value']) : undefined;
}

/** What a value holds: the items of a list under the list's own key, or a map's members. */
function membersOf(value: unknown, key: string): readonly (readonly [string, unknown])[] {
  if (Array.isArray(value)) {
    return value.map((item: unknown) => [key, item]);
  }
  const members: [string, unknown][] = [];
  if (isJsonLdObject(value)) {
    for (const name in value) {
      members.push([name, value[name]]);
    }
  }
  return members;
}

export function isJsonLdObject(value: unknown): value is JsonLdObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** What safe mode calls a word that it can make into no address. */
const WORD_EVENTS: ReadonlySet<unknown> = new Set([
  'reserved @id value',
  'relative @type reference',
]);

/** The processor's safe mode names the key it refused inside `details.event.details`. */
function failureOf(error: unknown): ExpandFailure {
  const event = safeModeEventIn(error);
  const failure = {
    message: jsonLdFailureMessage(error),
    losesAWord: WORD_EVENTS.has(event?.code),
    cause: toError(error),
  };
  const details = event?.code === 'invalid property' ? event.details : undefined;
  const unknownKey = isDetails(details) ? details.property : undefined;
  return typeof unknownKey === 'string' ? { ...failure, unknownKey } : failure;
}

function safeModeEventIn(error: unknown): SafeModeDetails | undefined {
  const details = isDetails(error) ? error.details : undefined;
  const event = isDetails(details) ? details.event : undefined;
  return isDetails(event) ? event : undefined;
}

/** Of the untyped parts of a `JsonLdError`, those that are read here. */
interface SafeModeDetails {
  readonly details?: unknown;
  readonly event?: unknown;
  readonly code?: unknown;
  readonly property?: unknown;
}

function isDetails(value: unknown): value is SafeModeDetails {
  return typeof value === 'object' && value !== null;
}
