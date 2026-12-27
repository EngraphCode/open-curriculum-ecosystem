/**
 * Joins what the two overlapping sets of sections found in one text.
 *
 * @remarks
 * A finding of the first set and one of the second are one finding where they are of one kind and
 * quote the same words at the same place. Both wordings are kept. Findings whose quotations only overlap stay apart,
 * since one sentence can hold two duties: each names the others, for a reader to compare.
 *
 * @packageDocumentation
 */

import { locateQuotation, wordsOf, type Quotation } from './quotation.js';
import type { LineRange, Section } from './split-text.js';

/** One finding as a scanner returned it, with the section and the brief that it came from. */
export interface ScannedFinding {
  readonly section: string;
  readonly kind: string;
  readonly finding: string;
  readonly limit: string;
  readonly leadIn: string;
  readonly quotes: readonly string[];
  /** Only for a procedure: its steps, in order. */
  readonly steps?: readonly string[];
  /** Only for a duty: when it applies. */
  readonly appliesWhen?: string;
  /** Only for a decision: what later text in the section changes. */
  readonly changedLater?: string;
}

/** One finding after the join. */
export interface JoinedFinding extends Omit<ScannedFinding, 'section'> {
  readonly seenBy: readonly string[];
  /** How many sections hold all the lines quoted, or null where a quotation is missing. */
  readonly couldSee: number | null;
  readonly quotation: Quotation['state'];
  /** The words quoted that the text does not have there. */
  readonly differs: readonly string[];
  /** The words that the text has there and the quotation leaves out. */
  readonly leftOut: readonly string[];
  readonly firstLine: number | null;
  readonly lastLine: number | null;
  /** The places in the list returned of the findings whose quotations overlap with this one's. */
  readonly overlaps: readonly number[];
  /** The other section's wording, where two saw it. */
  readonly alsoSaid: Omit<ScannedFinding, 'section' | 'kind'> | null;
}

type SectionPlace = Pick<Section, 'set' | 'ranges'> & { readonly id: string };

interface Located {
  readonly source: ScannedFinding;
  readonly set: 1 | 2;
  readonly places: readonly Quotation[];
}

const words = (text: string): ReadonlySet<string> => new Set(wordsOf(text).map((w) => w.word));

/** The share of all the words of two texts that both have, from 0 to 1. */
function likeness(a: string, b: string): number {
  const one = words(a);
  const two = words(b);
  const all = new Set([...one, ...two]).size;
  return all === 0 ? 0 : [...one].filter((word) => two.has(word)).length / all;
}

function overlap(a: Quotation, b: Quotation): boolean {
  return a.state !== 'missing' && b.state !== 'missing' && a.from < b.to && b.from < a.to;
}

const overlapping = (a: Located, b: Located): boolean =>
  a.places.some((one) => b.places.some((two) => overlap(one, two)));

/** The words that each quotation has, with nothing left that two copies may differ in. */
const quotedBy = ({ source }: Located): readonly string[] =>
  source.quotes.map((quote) =>
    wordsOf(quote)
      .map(({ word }) => word)
      .join(' '),
  );

const placeOf = (place: Quotation | undefined): number | null =>
  place === undefined || place.state === 'missing' ? null : place.from;

/** The same words at the same place, or missing from the text in both. */
function sameQuotation(a: Located, b: Located): boolean {
  const one = quotedBy(a);
  const two = quotedBy(b);
  return (
    one.length === two.length &&
    one.every(
      (words, i) =>
        words !== '' && words === two[i] && placeOf(a.places[i]) === placeOf(b.places[i]),
    )
  );
}

function sameThing(a: Located, b: Located): boolean {
  return a.source.kind === b.source.kind && sameQuotation(a, b);
}

/** The pairs to join, the likest first, each finding in one pair at most. */
function pair(located: readonly Located[]): ReadonlyMap<Located, Located> {
  const second = located.filter((one) => one.set === 2);
  const candidates = located
    .filter((one) => one.set === 1)
    .flatMap((a) =>
      second
        .filter((b) => sameThing(a, b))
        .map((b) => ({ a, b, like: likeness(a.source.finding, b.source.finding) })),
    )
    .toSorted((x, y) => y.like - x.like);
  const partner = new Map<Located, Located>();
  for (const { a, b } of candidates) {
    if (!partner.has(a) && !partner.has(b)) {
      partner.set(a, b);
      partner.set(b, a);
    }
  }
  return partner;
}

/** How much one wording tells: a stated limit counts first, then the length of its quotation. */
function fullness({ source }: Located): number {
  const limited = /^none\b/i.test(source.limit.trim()) ? 0 : 1_000_000;
  return limited + source.quotes.join(' ').length;
}

function linesQuoted(places: readonly Quotation[]): LineRange | null {
  const known = places.flatMap((place) => (place.state === 'missing' ? [] : [place]));
  return known.length === 0
    ? null
    : {
        first: Math.min(...known.map((place) => place.firstLine)),
        last: Math.max(...known.map((place) => place.lastLine)),
      };
}

function worst(places: readonly Quotation[]): Quotation['state'] {
  const states = new Set(places.map((place) => place.state));
  if (states.has('missing')) {
    return 'missing';
  }
  return states.has('altered') ? 'altered' : 'found';
}

function wordingOf(source: ScannedFinding): JoinedFinding['alsoSaid'] {
  const { finding, limit, leadIn, quotes, steps, appliesWhen, changedLater } = source;
  return {
    finding,
    limit,
    leadIn,
    quotes,
    ...(steps === undefined ? {} : { steps }),
    ...(appliesWhen === undefined ? {} : { appliesWhen }),
    ...(changedLater === undefined ? {} : { changedLater }),
  };
}

function report(
  main: Located,
  other: Located | undefined,
  sections: readonly SectionPlace[],
): Omit<JoinedFinding, 'overlaps'> {
  const { section, ...source } = main.source;
  const lines = linesQuoted(main.places);
  const holds = ({ ranges }: SectionPlace): boolean =>
    lines !== null && ranges.some(({ first, last }) => lines.first >= first && lines.last <= last);
  return {
    ...source,
    seenBy: [section, ...(other === undefined ? [] : [other.source.section])].toSorted((a, b) =>
      a.localeCompare(b),
    ),
    couldSee: lines === null ? null : sections.filter(holds).length,
    quotation: worst(main.places),
    differs: main.places.flatMap((place) => (place.state === 'altered' ? place.differs : [])),
    leftOut: main.places.flatMap((place) => (place.state === 'altered' ? place.leftOut : [])),
    firstLine: lines?.first ?? null,
    lastLine: lines?.last ?? null,
    alsoSaid: other === undefined ? null : wordingOf(other.source),
  };
}

/** Join the findings of one text, in the order of the text; those with no place come last. */
export function joinFindings(input: {
  readonly text: string;
  readonly sections: readonly SectionPlace[];
  readonly findings: readonly ScannedFinding[];
}): readonly JoinedFinding[] {
  const source = wordsOf(input.text);
  const byId = new Map(input.sections.map((section) => [section.id, section]));
  const located = input.findings.map((finding): Located => {
    const section = byId.get(finding.section);
    return {
      source: finding,
      set: section?.set ?? 1,
      places: finding.quotes.map((quote) => locateQuotation(quote, source, section?.ranges)),
    };
  });
  const partner = pair(located);
  const done = new Set<Located>();
  const kept: Located[] = [];
  for (const one of located.toSorted((a, b) => fullness(b) - fullness(a))) {
    if (!done.has(one)) {
      kept.push(one);
      done.add(partner.get(one) ?? one);
    }
  }
  const at = (one: Located): number => linesQuoted(one.places)?.first ?? Number.MAX_SAFE_INTEGER;
  const inOrder = kept.toSorted((a, b) => at(a) - at(b));
  return inOrder.map((one) => ({
    ...report(one, partner.get(one), input.sections),
    overlaps: inOrder.flatMap((other, i) => (other !== one && overlapping(one, other) ? [i] : [])),
  }));
}
