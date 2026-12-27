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

/** What one judge returned. `files` names those that they settled, with spaces between. */
export interface Judgement {
  readonly files: string;
  readonly concepts: readonly Verdict[];
  readonly doubts: readonly Verdict[];
}

/** What one reader returned. */
export interface Reading {
  readonly files: string;
  readonly doubts: readonly { readonly ids: readonly string[]; readonly doubt: string }[];
  readonly same: readonly { readonly ids: readonly string[]; readonly closeness: string }[];
}

interface Run {
  readonly findings: readonly NamedFinding[];
  /** The names of the files that the findings were shared out over. */
  readonly files: readonly string[];
  /** The texts that could not be read or cut, with the reason. */
  readonly refused: readonly string[];
  readonly read: readonly Reading[];
  readonly judged: readonly Judgement[];
}

const idsOf = (named: readonly { readonly ids: readonly string[] }[]): ReadonlySet<string> =>
  new Set(named.flatMap(({ ids }) => ids));

/** A judge asked for a mend and gave no words for it, which is no verdict. */
const mendsNothing = ({ verdict, words }: Verdict): boolean =>
  verdict === 'mend' && words.trim() === '';

/** What a reader named and no judge gave a verdict on: whole sets, and the doubted ids alone. */
function unsettled({ read, judged }: Run): {
  readonly doubts: readonly Verdict[];
  readonly same: readonly Verdict[];
} {
  const doubted = idsOf(judged.flatMap((one) => one.doubts));
  const compared = idsOf(judged.flatMap((one) => one.concepts));
  const verdict = 'none';
  const wordless = judged.flatMap((one) => one.doubts).filter(mendsNothing);
  const doubts = read
    .flatMap((one) => one.doubts)
    .map(({ ids, doubt }) => ({
      ids: ids.filter((id) => !doubted.has(id)),
      verdict,
      words: doubt,
    }))
    .filter(({ ids }) => ids.length > 0);
  return {
    doubts: [
      ...doubts,
      ...wordless.map(({ ids }) => ({
        ids,
        verdict,
        words: 'to be mended, but with no new words',
      })),
    ],
    same: read
      .flatMap((one) => one.same)
      .filter(({ ids }) => ids.some((id) => !compared.has(id)))
      .map(({ ids, closeness }) => ({ ids, verdict, words: closeness })),
  };
}

/** The files whose reader answered and named nothing. It may not have opened them. */
const nothingNamed = (read: readonly Reading[]): readonly string[] =>
  read.filter(({ doubts, same }) => doubts.length + same.length === 0).map(({ files }) => files);

/** The files that no agent came back from. */
function filesLost(
  files: readonly string[],
  back: readonly { readonly files: string }[],
): readonly string[] {
  const done = new Set(back.flatMap((one) => one.files.split(' ')));
  return files.filter((file) => !done.has(file));
}

/** Write one finding of a run on a line, with its mended words before it where it has any. */
function lineWriter({ findings, judged }: Run): (id: string) => readonly string[] {
  const lines = new Map(findings.map((one) => [one.id, findingLine(one)]));
  const mended = new Map(
    judged
      .flatMap((one) => one.doubts)
      .filter((one) => one.verdict === 'mend' && !mendsNothing(one))
      .flatMap(({ ids, words }) => ids.map((id) => [id, words] as const)),
  );
  return (id) => {
    const line = lines.get(id);
    const words = mended.get(id);
    if (line === undefined) {
      return [];
    }
    return [words === undefined ? `- ${line}` : `- ${words} (was: ${line})`];
  };
}

/** Write one page: what was settled, and everything that was not. */
export function settle(run: Run): string {
  const concepts = run.judged.flatMap((one) => one.concepts).filter((one) => one.verdict === 'one');
  const doubts = run.judged.flatMap((one) => one.doubts);
  const open = unsettled(run);
  const line = lineWriter(run);
  const group = ({ words, ids }: Verdict): string => [words, ...ids.flatMap(line)].join('\n');
  const concept = (one: Verdict): string => {
    const gone = one.ids.filter((id) => dropped.has(id));
    const words = gone.length === 0 ? one.words : `${one.words} (dropped too: ${gone.join(', ')})`;
    return group({ ...one, words });
  };
  const forPerson = doubts.filter(({ verdict }) => verdict === 'a person decides');
  const dropped = idsOf(doubts.filter(({ verdict }) => verdict === 'drop'));
  const elsewhere = new Set([...idsOf([...concepts, ...forPerson, ...open.doubts]), ...dropped]);
  const known = new Set(run.findings.map(({ id }) => id));
  const named = idsOf([
    ...run.judged.flatMap((one) => [...one.concepts, ...one.doubts]),
    ...run.read.flatMap((one) => [...one.doubts, ...one.same]),
  ]);
  const parts: readonly (readonly [string, readonly string[]])[] = [
    ['Concepts', concepts.map(concept)],
    ['For a person', forPerson.map(group)],
    ['Named by a reader, no verdict', [...open.doubts, ...open.same].map(group)],
    ['Texts that were never scanned', run.refused],
    ['Files with no answer from a reader', filesLost(run.files, run.read)],
    ['Files whose reader named nothing', nothingNamed(run.read)],
    ['Files with no answer from a judge', filesLost(run.files, run.judged)],
    ['Ids that no finding has', [...named].filter((id) => !known.has(id))],
    ['Findings by themselves', [...known].filter((id) => !elsewhere.has(id)).flatMap(line)],
    ['Dropped', [...dropped].flatMap(line)],
  ];
  return parts
    .map(([title, entries]) => `\n# ${title}\n\n${entries.join('\n\n') || 'None.'}\n`)
    .join('');
}
