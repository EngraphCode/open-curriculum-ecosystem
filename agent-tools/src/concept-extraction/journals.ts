/**
 * Reads the results of a run's agents out of the journals that the workflows keep.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import type { ScannedFinding } from './join-findings.js';
import type { Judgement, Reading } from './settle.js';

/** One line of a workflow's journal that holds the result of a scan. */
const scanLineSchema = z.object({
  type: z.literal('result'),
  result: z.object({
    section: z.string(),
    kind: z.string(),
    findings: z.array(
      z.object({
        finding: z.string(),
        limit: z.string(),
        lead_in: z.string(),
        quotes: z.array(z.string()),
        steps: z.array(z.string()).optional(),
        applies_when: z.string().optional(),
        changed_later: z.string().optional(),
      }),
    ),
  }),
});
type Scan = z.infer<typeof scanLineSchema>['result'];

const ids = z.array(z.string());
const verdicts = z.array(z.object({ ids, verdict: z.string(), words: z.string() }));

/** One line of a workflow's journal that holds the result of a judge. */
const judgeLineSchema = z.object({
  type: z.literal('result'),
  result: z.object({ files: z.string(), concepts: verdicts, doubts: verdicts }),
});

/** One line of a workflow's journal that holds the result of a reader. */
const readerLineSchema = z.object({
  type: z.literal('result'),
  result: z.object({
    files: z.string(),
    doubts: z.array(z.object({ ids, doubt: z.string() })),
    same: z.array(z.object({ ids, closeness: z.string() })),
  }),
});

/** One line of a workflow's journal that holds the result of a comparer. */
const compareLineSchema = z.object({
  type: z.literal('result'),
  result: z.object({ held: z.array(z.object({ ids })), lacking: z.array(z.object({ ids })) }),
});

/** The lines of some journals. */
export interface Journals {
  readonly results: readonly unknown[];
  /** How many lines do not parse, as the last one of a run that was cut off. */
  readonly brokenLines: number;
}

function parseLine(line: string): readonly unknown[] {
  try {
    const parsed: unknown = JSON.parse(line);
    return [parsed];
  } catch {
    return [];
  }
}

/** Take the lines out of the text of some journals, and count those that do not parse. */
export function readJournals(texts: readonly string[]): Journals {
  const lines = texts.flatMap((text) => text.split('\n')).filter((line) => line.trim() !== '');
  const results = lines.flatMap(parseLine);
  return { results, brokenLines: lines.length - results.length };
}

/** The results of one form, in their order. */
function resultsOf<T>(
  results: readonly unknown[],
  form: z.ZodType<{ readonly result: T }>,
): readonly T[] {
  return results.flatMap((line) => {
    const parsed = form.safeParse(line);
    return parsed.success ? [parsed.data.result] : [];
  });
}

/** The scans; where a pair was scanned twice, the last one counts. */
export function scansIn(results: readonly unknown[]): readonly Scan[] {
  const scans = new Map<string, Scan>();
  for (const scan of resultsOf(results, scanLineSchema)) {
    scans.set(`${scan.section} ${scan.kind}`, scan);
  }
  return [...scans.values()];
}

type RawFinding = Scan['findings'][number];

function asScanned(section: string, kind: string, raw: RawFinding): ScannedFinding {
  const { finding, limit, lead_in: leadIn, quotes, steps } = raw;
  const { applies_when: appliesWhen, changed_later: changedLater } = raw;
  return {
    section,
    kind,
    finding,
    limit,
    leadIn,
    quotes,
    ...(steps === undefined ? {} : { steps }),
    ...(appliesWhen === undefined ? {} : { appliesWhen }),
    ...(changedLater === undefined ? {} : { changedLater }),
  };
}

/** The findings of one scan, in the form that the join takes. */
export function findingsOf({ section, kind, findings }: Scan): readonly ScannedFinding[] {
  return findings.map((raw) => asScanned(section, kind, raw));
}

/** What the judges settled. */
export function judgementsIn(results: readonly unknown[]): readonly Judgement[] {
  return resultsOf(results, judgeLineSchema);
}

/** What the readers named. */
export function readingsIn(results: readonly unknown[]): readonly Reading[] {
  return resultsOf(results, readerLineSchema);
}

/** The ids that the comparers named, each once, and those of them that no finding has. */
export function comparedIdsIn(
  results: readonly unknown[],
  findings: readonly { readonly id: string }[],
): { readonly named: readonly string[]; readonly unknown: readonly string[] } {
  const ids = resultsOf(results, compareLineSchema).flatMap(({ held, lacking }) =>
    [...held, ...lacking].flatMap((one) => one.ids),
  );
  const named = [...new Set(ids)];
  const known = new Set(findings.map(({ id }) => id));
  return { named, unknown: named.filter((id) => !known.has(id)) };
}
