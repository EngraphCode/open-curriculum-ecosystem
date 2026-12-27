/**
 * What the scans of a run cover: which of them read their section, and what found nothing.
 *
 * @packageDocumentation
 */

import { locateQuotation, wordsOf } from './quotation.js';

/** What this page needs to know of a scan. */
interface Scanned {
  readonly section: string;
  readonly kind: string;
  /** The first words of the section, copied by the scanner as a sign that it read them. */
  readonly first_words: string;
  readonly findings: readonly unknown[];
}

export interface Coverage<S extends Scanned> {
  /** One scan of each pair: the last that read its section, or else the last. */
  readonly counted: readonly S[];
  /** The pairs that brought nothing back, or whose scanner did not read the section. */
  readonly notScanned: readonly string[];
  /** The sections in which no brief found anything. */
  readonly nothingFoundIn: readonly string[];
  /** How many scans of each kind read their section and found nothing. */
  readonly emptyScans: Readonly<Record<string, number>>;
  /** Scans of a section or a kind that the run does not have. They are in no finding. */
  readonly notOfThisRun: readonly string[];
}

/** The scanner is asked for ten words. It has read the section if this many are there. */
const ENOUGH_WORDS = 4;
/** The words given are looked for in this many of the section's first words. */
const OPENING_WORDS = 30;

const pairOf = ({ section, kind }: Scanned): string => `${section} ${kind}`;

function wasRead(firstWords: string, body: string): boolean {
  const opening = wordsOf(body).slice(0, OPENING_WORDS);
  return (
    wordsOf(firstWords).length >= Math.min(ENOUGH_WORDS, opening.length) &&
    (opening.length === 0 || locateQuotation(firstWords, opening).state !== 'missing')
  );
}

/**
 * Hold the scans that came back against the pairs that the run has.
 *
 * @param run - `pairs` are the names of a section and a kind, such as `s001 duty`, and `body` is
 *   the text of a section, below its heading lines.
 */
export function coverageOf<S extends Scanned>(run: {
  readonly pairs: readonly string[];
  readonly sections: readonly { readonly id: string; readonly body: string }[];
  readonly scans: readonly S[];
}): Coverage<S> {
  const bodies = new Map(run.sections.map(({ id, body }) => [id, body]));
  const known = new Set(run.pairs);
  const own = run.scans.filter((scan) => known.has(pairOf(scan)));
  const read = own.filter((scan) => wasRead(scan.first_words, bodies.get(scan.section) ?? ''));
  const done = new Map(read.map((scan) => [pairOf(scan), scan]));
  const counted = [...new Map([...own, ...read].map((scan) => [pairOf(scan), scan])).values()];
  const found = new Set(
    counted.filter(({ findings }) => findings.length > 0).map(({ section }) => section),
  );
  const emptyScans: Record<string, number> = {};
  for (const { kind, findings } of done.values()) {
    emptyScans[kind] = (emptyScans[kind] ?? 0) + (findings.length === 0 ? 1 : 0);
  }
  return {
    counted,
    notScanned: run.pairs.filter((pair) => !done.has(pair)),
    nothingFoundIn: run.sections.map(({ id }) => id).filter((id) => !found.has(id)),
    emptyScans,
    notOfThisRun: [...new Set(run.scans.map(pairOf).filter((pair) => !known.has(pair)))],
  };
}
