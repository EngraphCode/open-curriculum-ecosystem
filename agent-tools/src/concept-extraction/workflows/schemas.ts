/**
 * The forms in which the four types of agent give their results.
 *
 * @remarks
 * Written out as JSON Schema, since the sandbox that a workflow runs in has no schema library.
 *
 * @packageDocumentation
 */

import type { DerivedJsonSchema } from '../../corpus-analysis/workflows/agent-schemas.js';
import type { Brief } from '../briefs/brief.js';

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

type Kind = Pick<Brief, 'kind' | 'extra'>;

/** The findings of one kind, with the field that only this kind has. */
const findingsOf = ({ extra }: Kind): Schema =>
  listOf({
    finding: text,
    limit: text,
    lead_in: text,
    quotes: someTexts,
    ...(extra === undefined ? {} : { [extra[0]]: extra[0] === 'steps' ? someTexts : text }),
  });

/**
 * The result of a scan for one kind. `first_words` shows that the scanner opened the section, and not that it read to the end: a
 * workflow opens no files, so the join checks it. The section and the kind can only be the ones that
 * were asked for.
 */
export const scanSchema = (section: string, brief: Kind): DerivedJsonSchema =>
  record({
    section: choice(section),
    kind: choice(brief.kind),
    first_words: text,
    findings: findingsOf(brief),
  });

/** The result of a scan for several kinds: a list for each, under the name of the kind. */
export const allKindsSchema = (section: string, briefs: readonly Kind[]): DerivedJsonSchema =>
  record({
    section: choice(section),
    first_words: text,
    ...Object.fromEntries(briefs.map((brief) => [brief.kind, findingsOf(brief)])),
  });

export interface ReaderResult {
  readonly doubts: readonly unknown[];
  readonly same: readonly unknown[];
}

/**
 * Ids and words from closed lists only: a program puts the texts of the findings back. `files` can
 * only be what was asked for, so that a lost reader or judge can be named. So can `join`, the mark of
 * the join whose ids they are.
 */
export const readerSchema = (join: string, file: string): DerivedJsonSchema<ReaderResult> =>
  record({
    join: choice(join),
    files: choice(file),
    doubts: listOf({
      ids: someTexts,
      doubt: choice(
        'goes beyond the text',
        'wrong kind',
        'unclear by itself',
        'conflicts with another',
        'lost a condition or a limit',
      ),
    }),
    same: listOf({ ids: { ...someTexts, minItems: 2 }, closeness: choice('same', 'near') }),
  });

/** `words` is empty but where something is joined, mended or left to a person. */
export const judgeSchema = (join: string, files: string): DerivedJsonSchema =>
  record({
    join: choice(join),
    files: choice(files),
    concepts: listOf({ ids: someTexts, verdict: choice('one', 'apart'), words: text }),
    doubts: listOf({
      ids: someTexts,
      verdict: choice('sound', 'mend', 'drop', 'a person decides'),
      words: text,
    }),
  });

export interface ScoreResult {
  readonly scores: readonly { readonly text: string }[];
}

export const SCORE_SCHEMA: DerivedJsonSchema<ScoreResult> = record({
  scores: listOf({
    text,
    findings: count,
    wrong_kind: texts,
    distorted: texts,
    invented: texts,
    missed: listOf({ what: text, quote: text, matters: { type: 'boolean' } }),
  }),
  faults_that_came_back: texts,
});

export interface CompareResult {
  readonly held: readonly {
    readonly item: string;
    readonly ids: readonly string[];
    readonly how: 'whole' | 'part';
    readonly lacks: string;
  }[];
  readonly lacking: readonly Gap[];
}

/** One thing that the findings have and the list lacks. */
export interface Gap {
  readonly ids: readonly string[];
  readonly what: string;
  readonly nearest: string;
  readonly type: string;
}

export const compareSchema = (join: string, file: string): DerivedJsonSchema<CompareResult> =>
  record({
    join: choice(join),
    files: choice(file),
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

export interface GapResult {
  readonly verdicts: readonly { readonly n: number }[];
}

/** A verdict on each gap, by its number. `words` is empty but where the gap is taken in. */
export const GAP_SCHEMA: DerivedJsonSchema<GapResult> = record({
  verdicts: listOf({
    n: count,
    verdict: choice(
      'take it in',
      'the list holds it',
      'not worth having',
      'the text does not say so',
      'a person decides',
    ),
    words: text,
    where: text,
  }),
});
