/**
 * Reads the results of a run's agents out of the journals that the workflows keep.
 *
 * @packageDocumentation
 */

import { readFileSync } from 'node:fs';

import { z } from 'zod';

import type { ScannedFinding } from './join-findings.js';
import type { Judgement } from './settle.js';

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

const verdicts = z.array(
  z.object({ ids: z.array(z.string()), verdict: z.string(), words: z.string() }),
);
/** One line of a workflow's journal that holds the result of a judge. */
const judgeLineSchema = z.object({
  type: z.literal('result'),
  result: z.object({ concepts: verdicts, doubts: verdicts }),
});

/** The results of one form in some journals, in their order. */
function resultsIn<T>(
  journals: readonly string[],
  form: z.ZodType<{ readonly result: T }>,
): readonly T[] {
  return journals
    .flatMap((path) => readFileSync(path, 'utf8').split('\n'))
    .flatMap((line) => {
      const parsed = line === '' ? null : form.safeParse(JSON.parse(line));
      return parsed?.success === true ? [parsed.data.result] : [];
    });
}

/** The scans in some journals; where a pair was scanned twice, the last one counts. */
export function scansIn(journals: readonly string[]): readonly Scan[] {
  const scans = new Map<string, Scan>();
  for (const scan of resultsIn(journals, scanLineSchema)) {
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

/** What the judges in some journals settled. */
export function judgementsIn(journals: readonly string[]): readonly Judgement[] {
  return resultsIn(journals, judgeLineSchema);
}
