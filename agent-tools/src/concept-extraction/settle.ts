/**
 * Puts the texts of the findings back into the judges' verdicts, which name them by id alone.
 *
 * @packageDocumentation
 */

import { findingLine, type NamedFinding } from './reading-files.js';

interface Verdict {
  readonly ids: readonly string[];
  readonly verdict: string;
  readonly words: string;
}

/** What one judge returned. */
export interface Judgement {
  readonly concepts: readonly Verdict[];
  readonly doubts: readonly Verdict[];
}

/** Write one page: the concepts, the other findings, what a person decides, and what was dropped. */
export function settle(findings: readonly NamedFinding[], judged: readonly Judgement[]): string {
  const byId = new Map(findings.map((one) => [one.id, one]));
  const concepts = judged.flatMap((one) => one.concepts).filter(({ verdict }) => verdict === 'one');
  const doubts = judged.flatMap((one) => one.doubts);
  const having = (verdict: string): readonly Verdict[] =>
    doubts.filter((doubt) => doubt.verdict === verdict);
  const mended = new Map(
    having('mend').flatMap(({ ids, words }) => ids.map((id) => [id, words] as const)),
  );
  const idsOf = (verdicts: readonly Verdict[]): ReadonlySet<string> =>
    new Set(verdicts.flatMap(({ ids }) => ids));
  const line = (id: string): readonly string[] => {
    const one = byId.get(id);
    const words = mended.get(id);
    if (one === undefined) {
      return [];
    }
    return [
      words === undefined ? `- ${findingLine(one)}` : `- ${words} (was: ${findingLine(one)})`,
    ];
  };
  const group = ({ words, ids }: Verdict): string => [words, ...ids.flatMap(line)].join('\n');
  const dropped = idsOf(having('drop'));
  const elsewhere = new Set([...idsOf(concepts), ...idsOf(having('a person decides')), ...dropped]);
  const named = idsOf([...concepts, ...doubts]);
  const parts: readonly (readonly [string, readonly string[]])[] = [
    ['Concepts', concepts.map(group)],
    ['For a person', having('a person decides').map(group)],
    [
      'Findings by themselves',
      findings.filter(({ id }) => !elsewhere.has(id)).flatMap(({ id }) => line(id)),
    ],
    ['Dropped', [...dropped].flatMap(line)],
    ['Ids that no finding has', [...named].filter((id) => !byId.has(id))],
  ];
  return parts
    .map(([title, entries]) => `\n# ${title}\n\n${entries.join('\n\n') || 'None.'}\n`)
    .join('');
}
