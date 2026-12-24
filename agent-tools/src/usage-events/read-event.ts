/**
 * The text of an event, to JSON whose fields are all there: the rules
 * `unknown-key` and `field-there`.
 *
 * They are held here, before there is a graph, because JSON-LD drops an unknown
 * key and a `null` in silence, and makes the same graph of one value and of a
 * list of one. Whether a value is right is not asked here.
 *
 * No message of a parser is passed on, since it can quote what it refused.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries, typeSafeKeys } from '@oaknational/type-helpers';
import { z } from 'zod';

import { isJsonObject, parseJsonTextResult, type JsonObject } from '../core/json.js';
import { keyHeldTwice } from '../plans/key-held-twice.js';
import {
  MAY_BE_NOT_KNOWN,
  type EventRefusal,
  type Stretch,
  type TokenEntry,
  type UsageEvent,
} from './types.js';

/**
 * One value, right or wrong. No `z.number()`, since that refuses `1e999`, which
 * JSON reads as an infinite number: a wrong value, and no field that is missing.
 */
const ONE = z.custom<string | number | boolean>(
  (value) => typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean',
);

const STRETCH = z.object({ from: ONE, to: ONE } satisfies Record<keyof Stretch, typeof ONE>);

const TOKEN_ENTRY = z.object({
  model: ONE,
  effort: ONE,
  input: ONE,
  cache_write_1h: ONE,
  cache_write_5m: ONE,
  cache_read: ONE,
  output: ONE,
} satisfies Record<keyof TokenEntry, typeof ONE>);

/** Each field of an event, as one value or a list. */
const EVENT = z.object({
  id: ONE,
  type: ONE,
  form: ONE,
  serves: ONE,
  run: ONE,
  role: ONE,
  started_by: ONE,
  continues: ONE,
  started_at: ONE,
  ended_at: ONE,
  active_seconds: ONE.optional(),
  stretches: z.array(STRETCH),
  turns: ONE,
  compactions: ONE,
  brief_characters: ONE.optional(),
  proofs_passed_at: ONE.optional(),
  tokens: z.array(TOKEN_ENTRY),
  web_searches: ONE.optional(),
  web_fetches: ONE.optional(),
  host: ONE,
  harness: ONE,
  harness_versions: z.array(ONE).min(1).optional(),
  ended: ONE,
  counts: ONE,
  not_known: z.array(z.enum(MAY_BE_NOT_KNOWN)),
} satisfies Record<keyof UsageEvent, z.ZodType>);

/** An event whose fields are all there. Each value may still be wrong. */
export type EventFields = z.output<typeof EVENT>;

/** The fields that an agent's event always has, and a main session's never. */
const OF_AN_AGENT = ['active_seconds', 'brief_characters'] as const;

const KEYS = typeSafeKeys(EVENT.shape);
const KEYS_OF_A_STRETCH = typeSafeKeys(STRETCH.shape);
const KEYS_OF_AN_ENTRY = typeSafeKeys(TOKEN_ENTRY.shape);

/** Every key that an event may hold, in the order in which faults are reported. */
export const KEYS_IN_ORDER: readonly string[] = [
  ...KEYS,
  ...KEYS_OF_A_STRETCH,
  ...KEYS_OF_AN_ENTRY,
];

/** The keys of the objects that stand under a field. No other field holds any. */
const KEYS_UNDER: ReadonlyMap<string, readonly string[]> = new Map<string, readonly string[]>([
  ['stretches', KEYS_OF_A_STRETCH],
  ['tokens', KEYS_OF_AN_ENTRY],
]);

/** The first key that is not among those given, or that an object further down holds. */
function firstUnknown(value: unknown, known: readonly string[]): string | undefined {
  if (Array.isArray(value)) {
    return firstOf(value, (member) => firstUnknown(member, known));
  }
  return isJsonObject(value)
    ? firstOf(typeSafeEntries(value), ([key, held]) =>
        known.includes(key) ? firstUnknown(held, KEYS_UNDER.get(key) ?? []) : key,
      )
    : undefined;
}

function firstOf<T>(
  items: readonly T[],
  find: (item: T) => string | undefined,
): string | undefined {
  for (const item of items) {
    const found = find(item);
    if (found !== undefined) {
      return found;
    }
  }
  return undefined;
}

/** The field that is there and should not be, or is not and should, by what the event says elsewhere. */
function firstOutOfPlace(event: EventFields): string | undefined {
  const { not_known: named, stretches } = event;
  if (new Set(named).size < named.length) {
    return 'not_known';
  }
  return (
    MAY_BE_NOT_KNOWN.find((field) => named.includes(field) === (event[field] !== undefined)) ??
    OF_AN_AGENT.find((field) => stretches.length > 0 !== (event[field] !== undefined))
  );
}

/** Hold an object with no unknown key to `field-there`. */
function readFields(object: JsonObject): Result<EventFields, EventRefusal> {
  const read = EVENT.safeParse(object);
  if (!read.success) {
    const field = read.error.issues[0]?.path.findLast((part) => typeof part === 'string');
    return err(field === undefined ? { rule: 'no-object' } : { rule: 'field-there', field });
  }
  const field = firstOutOfPlace(read.data);
  return field === undefined ? ok(read.data) : err({ rule: 'field-there', field });
}

/** Read the text of an event, and refuse one with an unknown key, or with a field not as it has to be. */
export function readEvent(text: string): Result<EventFields, EventRefusal> {
  const json = parseJsonTextResult(text, 'an event');
  if (!json.ok || !isJsonObject(json.value)) {
    return err({ rule: 'no-object' });
  }
  const unknown = firstUnknown(json.value, KEYS);
  if (unknown !== undefined) {
    return err({ rule: 'unknown-key', field: unknown });
  }
  // The first value of a key that stands twice is lost before it is looked through. An unknown key in
  // it is refused all the same, by the key that stands twice. That key is judged by its name alone,
  // wherever it stands: one that the form knows at another level is `field-there`.
  const twice = keyHeldTwice(text);
  return twice === undefined
    ? readFields(json.value)
    : err({ rule: KEYS_IN_ORDER.includes(twice) ? 'field-there' : 'unknown-key', field: twice });
}
