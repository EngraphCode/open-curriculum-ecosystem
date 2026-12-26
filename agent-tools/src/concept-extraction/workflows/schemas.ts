/**
 * The forms in which the four types of agent give their results.
 *
 * @remarks
 * Written out as JSON Schema, since the sandbox that a workflow runs in has no schema library.
 *
 * @packageDocumentation
 */

import type { DerivedJsonSchema } from '../../corpus-analysis/workflows/agent-schemas.js';

const text = { type: 'string' } as const;
const texts = { type: 'array', items: text } as const;
const someTexts = { ...texts, minItems: 1 } as const;
const count = { type: 'integer', minimum: 0 } as const;
const choice = (...words: string[]) => ({ type: 'string', enum: words }) as const;

type Schema = DerivedJsonSchema;

function record<T>(properties: Readonly<Record<string, Schema>>): DerivedJsonSchema<T> {
  return {
    type: 'object',
    additionalProperties: false,
    required: Object.getOwnPropertyNames(properties),
    properties,
  };
}

const listOf = (properties: Readonly<Record<string, Schema>>): Schema => ({
  type: 'array',
  items: record(properties),
});

export interface ScanResult {
  readonly section: string;
  readonly kind: string;
  readonly findings: readonly unknown[];
}

/** The result of one scan. The section and the kind can only be the ones that were asked for. */
export function scanSchema(
  section: string,
  kind: string,
  extra: string | undefined,
): DerivedJsonSchema<ScanResult> {
  return record({
    section: choice(section),
    kind: choice(kind),
    findings: listOf({
      finding: text,
      limit: text,
      lead_in: text,
      quotes: someTexts,
      ...(extra === undefined ? {} : { [extra]: extra === 'steps' ? someTexts : text }),
    }),
  });
}

export interface ReaderResult {
  readonly doubts: readonly unknown[];
  readonly same: readonly unknown[];
}

export const READER_SCHEMA: DerivedJsonSchema<ReaderResult> = record({
  doubts: listOf({
    ids: someTexts,
    type: choice(
      'goes beyond the text',
      'wrong kind',
      'unclear by itself',
      'two findings conflict',
      'lost a condition or a limit',
      'other',
    ),
    why: text,
  }),
  same: listOf({
    ids: { ...someTexts, minItems: 2 },
    concept: text,
    closeness: choice('same', 'near'),
    difference: text,
  }),
});

export const JUDGE_SCHEMA: DerivedJsonSchema = record({
  scores: listOf({
    text,
    findings: count,
    right: count,
    wrong_kind: count,
    distorted: count,
    invented: count,
    missed: listOf({ what: text, quote: text, matters: { type: 'boolean' } }),
  }),
  concepts: listOf({
    concept: text,
    ids: someTexts,
    verdict: choice('one concept', 'one concept with variants', 'must stay apart'),
    note: text,
  }),
  doubts: listOf({
    ids: someTexts,
    verdict: choice('sound as it is', 'mend', 'drop', 'a person must decide'),
    note: text,
  }),
  kinds: listOf({ kind: text, verdict: text }),
  faults_that_came_back: texts,
});

export interface CompareResult {
  readonly held: readonly {
    readonly item: string;
    readonly ids: readonly string[];
    readonly how: 'whole' | 'part';
    readonly lacks: string;
  }[];
  readonly lacking: readonly unknown[];
}

export const COMPARE_SCHEMA: DerivedJsonSchema<CompareResult> = record({
  held: listOf({ item: text, ids: someTexts, how: choice('whole', 'part'), lacks: text }),
  lacking: listOf({
    ids: someTexts,
    what: text,
    nearest: text,
    type: choice(
      'whole concept',
      'exception or limit',
      'step of a procedure',
      'number or name',
      'says something else',
    ),
  }),
});
