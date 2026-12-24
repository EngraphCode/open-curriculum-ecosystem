/**
 * A usage event, and the rules that one is held to.
 *
 * What each field and each word means is in the ontology,
 * `.agent/ontologies/usage-events/`, and so are the lists of words. A word is a
 * plain `string` here, so that no list has a second home in the code.
 *
 * @packageDocumentation
 */

/** One stretch of an agent's work, each end written as `yyyy-mm-ddThh:mm:ss.sssZ`. */
export interface Stretch {
  readonly from: string;
  readonly to: string;
}

/** The tokens of one model at one effort. */
export interface TokenEntry {
  readonly model: string;
  readonly effort: string;
  readonly input: number;
  readonly cache_write_1h: number;
  readonly cache_write_5m: number;
  readonly cache_read: number;
  readonly output: number;
}

/** The fields that may be named in `not_known`, in place of being there. */
export const MAY_BE_NOT_KNOWN = [
  'proofs_passed_at',
  'web_searches',
  'web_fetches',
  'harness_versions',
] as const;

/** The record of one session or agent, as its file holds it in JSON. */
export interface UsageEvent {
  /** A UUID of version 5, which is also the name of the file. */
  readonly id: string;
  readonly type: 'UsageEvent';
  readonly form: 1;
  /** The `id` of a plan, or a word. */
  readonly serves: string;
  readonly run: string;
  readonly role: string;
  /** The `id` of another event, or a word. */
  readonly started_by: string;
  /** The `id` of another event, or a word. */
  readonly continues: string;
  readonly started_at: string;
  readonly ended_at: string;
  /** Always there for an agent, and never for a main session. */
  readonly active_seconds?: number;
  /** In the order of time. Empty for a main session. */
  readonly stretches: readonly Stretch[];
  readonly turns: number;
  readonly compactions: number;
  /** Always there for an agent, and never for a main session. */
  readonly brief_characters?: number;
  readonly proofs_passed_at?: string;
  readonly tokens: readonly TokenEntry[];
  readonly web_searches?: number;
  readonly web_fetches?: number;
  readonly host: string;
  readonly harness: string;
  /** In the order first seen. */
  readonly harness_versions?: readonly string[];
  readonly ended: string;
  readonly counts: string;
  readonly not_known: readonly (typeof MAY_BE_NOT_KNOWN)[number][];
}

/**
 * The rules of the form, in the order in which they are taken. Of an event that
 * breaks several, the first is reported and nothing of the later ones.
 *
 * - `unknown-key`: no key but those of the form, at any depth.
 * - `field-there`: what has to be there is there, and is one value or a list as it has to be.
 * - `event-id`: the `id` is a UUID of version 5, in lower case, and the file's name.
 * - `field-value`: each value is of its kind, and each word is on its list.
 * - `start-and-day`: the start is not after the end, and the folder is the day of the start.
 * - `stretches`: they are in order, inside the event, and add up to `active_seconds`.
 * - `proofs-time`: the proofs passed between the start and the end.
 * - `tokens-entries`: there is one at least, and no two are of the same model and effort.
 * - `open-string`: the name of a model and a version each match their pattern.
 * - `not-itself`: no event starts or continues itself.
 */
export const RULES = [
  'unknown-key',
  'field-there',
  'event-id',
  'field-value',
  'start-and-day',
  'stretches',
  'proofs-time',
  'tokens-entries',
  'open-string',
  'not-itself',
] as const;

/** The name of a rule of the form. */
export type RuleName = (typeof RULES)[number];

/**
 * Why a text is no event. It never holds a value: a value may be private, and
 * what is refused is not known to be anything else.
 */
export interface EventRefusal {
  /** The first rule that is broken, or `no-object` where the text is no JSON object at all. */
  readonly rule: RuleName | 'no-object';
  /** The field at fault, or the key that is not known. Nothing for a text that is no object. */
  readonly field?: string;
}
