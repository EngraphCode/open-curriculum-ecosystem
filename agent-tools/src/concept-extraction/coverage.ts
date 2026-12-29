/**
 * What the scans of a run cover: which of them opened their section, and what found nothing.
 *
 * @remarks
 * The first words show that a scanner opened its section. Nothing shows that it read to the end.
 *
 * @packageDocumentation
 */

import { locateQuotation, wordsOf } from './quotation.js';

/** What this page needs to know of a scan. */
interface Scanned {
  readonly section: string;
  readonly kind: string;
  /** The first words of the section, copied by the scanner as a sign that it opened it. */
  readonly first_words: string;
  readonly findings: readonly unknown[];
}

export interface Coverage<S extends Scanned> {
  /** Every scan that opened its section. The others add nothing. */
  readonly counted: readonly S[];
  /** The pairs with no scan that opened the section. */
  readonly notScanned: readonly string[];
  /**
   * The pair of each scan that did not open its section, also where another scan opened it. Such a
   * scan adds nothing.
   */
  readonly notOpened: readonly string[];
  /** How many scans `notOpened` names. */
  readonly notOpenedScans: number;
  /** The sections in which no brief found anything. */
  readonly nothingFoundIn: readonly string[];
  /** How many pairs have more than one scan that opened the section. Their findings all count. */
  readonly scannedAgain: number;
  /** How many scans of each kind opened their section and found nothing. */
  readonly emptyScans: Readonly<Record<string, number>>;
  /** Scans of a section or a kind that the run does not have. They are in no finding. */
  readonly notOfThisRun: readonly string[];
}

/** How many of the section's first words the scanner is asked to copy. */
export const WORDS_ASKED_FOR = 10;
/** A scanner that gives fewer words than this, of a section that has them, did not open it. */
const ENOUGH_WORDS = 4;
/** The words given are looked for in this many of the section's first words. */
const OPENING_WORDS = 30;

const pairOf = ({ section, kind }: Scanned): string => `${section} ${kind}`;

/**
 * Some scanners copy more than they are asked for, and some put a heading first. So it is enough
 * that the first ten words given, the first thirty or all of them stand in the section's opening.
 */
function wasOpened(firstWords: string, body: string): boolean {
  const opening = wordsOf(body).slice(0, OPENING_WORDS);
  const given = wordsOf(firstWords).map(({ word }) => word);
  return (
    given.length >= Math.min(ENOUGH_WORDS, opening.length) &&
    (opening.length === 0 ||
      [WORDS_ASKED_FOR, OPENING_WORDS, given.length].some(
        (many) => locateQuotation(given.slice(0, many).join(' '), opening).state !== 'missing',
      ))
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
  const opened = (scan: S): boolean => wasOpened(scan.first_words, bodies.get(scan.section) ?? '');
  const ofRun = run.scans.filter((scan) => known.has(pairOf(scan)));
  const counted = ofRun.filter(opened);
  const notOpened = ofRun.filter((scan) => !opened(scan)).map(pairOf);
  const done = new Set(counted.map(pairOf));
  const again = new Set(counted.map(pairOf).filter((pair, i, all) => all.indexOf(pair) !== i));
  const found = new Set(
    counted.filter(({ findings }) => findings.length > 0).map(({ section }) => section),
  );
  const emptyScans: Record<string, number> = {};
  for (const { kind, findings } of counted) {
    emptyScans[kind] = (emptyScans[kind] ?? 0) + (findings.length === 0 ? 1 : 0);
  }
  return {
    counted,
    notScanned: run.pairs.filter((pair) => !done.has(pair)),
    notOpened,
    notOpenedScans: notOpened.length,
    scannedAgain: again.size,
    nothingFoundIn: run.sections.map(({ id }) => id).filter((id) => !found.has(id)),
    emptyScans,
    notOfThisRun: [...new Set(run.scans.map(pairOf).filter((pair) => !known.has(pair)))],
  };
}
