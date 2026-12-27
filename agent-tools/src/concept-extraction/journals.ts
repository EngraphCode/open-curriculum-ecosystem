/**
 * Reads the results of a run's agents out of the journals that the workflows keep.
 *
 * @packageDocumentation
 */

import { typeSafeEntries } from '@oaknational/type-helpers';
import { z } from 'zod';

import type { ScannedFinding } from './join-findings.js';
import type { Judgement, Reading } from './settle.js';

const findingsSchema = z.array(
  z.object({
    finding: z.string(),
    limit: z.string(),
    lead_in: z.string(),
    quotes: z.array(z.string()),
    steps: z.array(z.string()).optional(),
    applies_when: z.string().optional(),
    changed_later: z.string().optional(),
  }),
);

const scanSchema = z.object({
  section: z.string(),
  kind: z.string(),
  first_words: z.string(),
  findings: findingsSchema,
});
type Scan = z.infer<typeof scanSchema>;

/** The result of one scanner for several kinds, as one scan of each kind. */
const allKindsSchema = z
  .object({ section: z.string(), first_words: z.string() })
  .catchall(findingsSchema)
  .transform(({ section, first_words, ...lists }): readonly Scan[] =>
    typeSafeEntries(lists).map(([kind, findings]) => ({ section, kind, first_words, findings })),
  );

/** One line of a workflow's journal that holds the result of a scanner, for one kind or several. */
const scanLineSchema = z.object({
  type: z.literal('result'),
  result: z.union([scanSchema.transform((scan): readonly Scan[] => [scan]), allKindsSchema]),
});

const ids = z.array(z.string());
const verdicts = z.array(z.object({ ids, verdict: z.string(), words: z.string() }));

/** One line of a workflow's journal that holds the result of a judge. */
const judgeLineSchema = z.object({
  type: z.literal('result'),
  result: z.object({ join: z.string(), files: z.string(), concepts: verdicts, doubts: verdicts }),
});

/** One line of a workflow's journal that holds the result of a reader. */
const readerLineSchema = z.object({
  type: z.literal('result'),
  result: z.object({
    join: z.string(),
    files: z.string(),
    doubts: z.array(z.object({ ids, doubt: z.string() })),
    same: z.array(z.object({ ids, closeness: z.string() })),
  }),
});

/** One line of a workflow's journal that holds the result of a comparer. */
const compareLineSchema = z.object({
  type: z.literal('result'),
  result: z.object({
    join: z.string(),
    files: z.string(),
    held: z.array(z.object({ ids })),
    lacking: z.array(z.object({ ids })),
  }),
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

/** Every scan of a section for one kind, in the order of the journals. */
export function scansIn(results: readonly unknown[]): readonly Scan[] {
  return resultsOf(results, scanLineSchema).flat();
}

type RawFinding = Scan['findings'][number];

function asScanned(
  from: Pick<ScannedFinding, 'section' | 'kind' | 'scan'>,
  raw: RawFinding,
): ScannedFinding {
  const { finding, limit, lead_in: leadIn, quotes, steps } = raw;
  const { applies_when: appliesWhen, changed_later: changedLater } = raw;
  return {
    ...from,
    finding,
    limit,
    leadIn,
    quotes,
    ...(steps === undefined ? {} : { steps }),
    ...(appliesWhen === undefined ? {} : { appliesWhen }),
    ...(changedLater === undefined ? {} : { changedLater }),
  };
}

/** The findings of one scan, in the form that the join takes. `scan` tells it from the others. */
export function findingsOf(
  { section, kind, findings }: Scan,
  scan: number,
): readonly ScannedFinding[] {
  return findings.map((raw) => asScanned({ section, kind, scan }, raw));
}

/**
 * The findings of the scans of some sections. Each scan gets a number of its own, so that two scans
 * of one section are told apart.
 */
export function findingsInSections(
  scans: readonly Scan[],
  sections: ReadonlySet<string>,
): readonly ScannedFinding[] {
  return scans.flatMap((scan, i) => (sections.has(scan.section) ? findingsOf(scan, i) : []));
}

/** What the judges settled. */
export function judgementsIn(results: readonly unknown[]): readonly Judgement[] {
  return resultsOf(results, judgeLineSchema);
}

/** What the readers named. */
export function readingsIn(results: readonly unknown[]): readonly Reading[] {
  return resultsOf(results, readerLineSchema);
}

/** What the comparers in some journals came back with, held against what the run has. */
export interface Compared {
  readonly comparers: number;
  readonly idsNamed: number;
  /** The ids named that no finding has. */
  readonly unknown: readonly string[];
  /** The files of findings that no comparer came back from. */
  readonly notCompared: readonly string[];
  /** The files whose comparer answered and named nothing. It may not have opened them. */
  readonly nothingNamedIn: readonly string[];
}

/** Hold the results of the comparers against the findings and the files of a run. */
export function comparedIn(
  results: readonly unknown[],
  run: { readonly ids: readonly string[]; readonly files: readonly string[] },
): Compared {
  const compared = resultsOf(results, compareLineSchema);
  const named = new Set(
    compared.flatMap(({ held, lacking }) => [...held, ...lacking].flatMap((one) => one.ids)),
  );
  const known = new Set(run.ids);
  const back = new Set(compared.map(({ files }) => files));
  return {
    comparers: compared.length,
    idsNamed: named.size,
    unknown: [...named].filter((id) => !known.has(id)),
    notCompared: run.files.filter((file) => !back.has(file)),
    nothingNamedIn: compared
      .filter(({ held, lacking }) => held.length + lacking.length === 0)
      .map(({ files }) => files),
  };
}
