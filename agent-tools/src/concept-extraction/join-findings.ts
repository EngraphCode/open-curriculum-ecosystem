/**
 * Joins what the two overlapping sets of sections found in one text.
 *
 * @remarks
 * A finding of the first set and one of the second are one finding where they are of one kind and
 * their quotations are the same or overlap. Overlap is counted in words: two sentences
 * that only share a line stay two findings. Each finding is joined to one other at most, the
 * nearest, so that two things said in one sentence are not merged away.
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
  readonly firstLine: number | null;
  readonly lastLine: number | null;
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

function sameThing(a: Located, b: Located): boolean {
  const key = (one: Located): string =>
    one.source.quotes.flatMap((quote) => wordsOf(quote).map((w) => w.word)).join(' ');
  return (
    a.source.kind === b.source.kind &&
    (key(a) === key(b) || a.places.some((one) => b.places.some((two) => overlap(one, two))))
  );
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
  const { finding, limit, leadIn, quotes, steps, changedLater } = source;
  return {
    finding,
    limit,
    leadIn,
    quotes,
    ...(steps === undefined ? {} : { steps }),
    ...(changedLater === undefined ? {} : { changedLater }),
  };
}

function report(
  main: Located,
  other: Located | undefined,
  sections: readonly SectionPlace[],
): JoinedFinding {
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
  const joined: JoinedFinding[] = [];
  for (const one of located.toSorted((a, b) => fullness(b) - fullness(a))) {
    if (!done.has(one)) {
      const other = partner.get(one);
      joined.push(report(one, other, input.sections));
      done.add(one);
      if (other !== undefined) {
        done.add(other);
      }
    }
  }
  const at = (finding: JoinedFinding): number => finding.firstLine ?? Number.MAX_SAFE_INTEGER;
  return joined.toSorted((a, b) => at(a) - at(b));
}
