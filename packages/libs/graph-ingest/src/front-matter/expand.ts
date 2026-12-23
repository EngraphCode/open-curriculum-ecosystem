/**
 * The one place where a plan meets the JSON-LD processor.
 *
 * Expansion turns each key and each word into its address. The processor's
 * safe mode refuses a key that the context lacks. It is silent about a list
 * that will leave no statement, and about text that cannot be an address, so
 * the expanded form is read for both.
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

import type { PageFacts } from './page-facts.js';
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
  /** True when a field holds an empty list that the graph would not show. */
  readonly losesAList: boolean;
}

export interface ExpandFailure {
  readonly message: string;
  /** The key that the context lacks, where that is the fault. */
  readonly unknownKey?: string;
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
    const addresses = new Set<string>();
    const lost = document.map((node) => readExpanded(node, '', addresses));
    return ok({ document, addresses, losesAList: lost.includes(true) });
  } catch (error) {
    const unknownKey = unknownKeyIn(error);
    const message = jsonLdFailureMessage(error);
    return err(unknownKey === undefined ? { message } : { message, unknownKey });
  }
}

/** What the program adds to a plan's own fields, under the one key `page`. */
export function addedByProgram(
  repository: string,
  { lines, characters, sections }: PageFacts,
): Readonly<JsonMap> {
  const headings: JsonMap = Object.fromEntries(
    sections.map(({ heading, empty, digest }) => [heading, { empty, digest }]),
  );
  return { page: { ...headings, lines, characters, held_in: repository } };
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

/** Collect the addresses, and say whether a property was left with an empty list. */
function readExpanded(value: unknown, key: string, addresses: Set<string>): boolean {
  if (typeof value === 'string' && (key === '@id' || key === '@type')) {
    addresses.add(value);
  }
  let losesAList = isLostList(value, key);
  for (const [name, held] of membersOf(value, key)) {
    losesAList = readExpanded(held, name, addresses) || losesAList;
  }
  return losesAList;
}

/** An `@list` keeps an empty list. Under any other key it leaves no statement. */
function isLostList(value: unknown, key: string): boolean {
  return Array.isArray(value) && value.length === 0 && key !== '@list';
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

function isJsonLdObject(value: unknown): value is JsonLdObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The processor's safe mode names the key it refused inside `details.event.details`. */
function unknownKeyIn(error: unknown): string | undefined {
  const event = safeModeEventIn(error);
  if (event?.code !== 'invalid property' || !isDetails(event.details)) {
    return undefined;
  }
  const { property } = event.details;
  return typeof property === 'string' ? property : undefined;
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
