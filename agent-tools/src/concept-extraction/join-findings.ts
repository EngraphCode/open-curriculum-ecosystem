/**
 * Joins what all the scans of the two overlapping sets of sections found in one text.
 *
 * @remarks
 * Two findings are one where they are of one kind, quote the same words at the same place, and come
 * from two sets of sections or from two scans of one section. Every wording is kept. Findings whose quotations only overlap stay apart,
 * since one sentence can hold two duties: each names the others, for a reader to compare.
 *
 * @packageDocumentation
 */

import { locateQuotation, wordsOf, type Quotation } from './quotation.js';
import type { LineRange, Section } from './split-text.js';

/** One finding as a scanner returned it, with the section and the brief that it came from. */
export interface ScannedFinding {
  readonly section: string;
  /** Which scan it is from: two of one section have two numbers. */
  readonly scan: number;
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

type Wording = Omit<ScannedFinding, 'section' | 'scan' | 'kind'>;

/** One finding after the join. */
export interface JoinedFinding extends Omit<ScannedFinding, 'section' | 'scan'> {
  /** The sections in which it was found. Two scans of one section count as one. */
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
  /** The wordings of the other scans that found it. */
  readonly alsoSaid: readonly Wording[];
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

/**
 * What two findings share where they are of one kind and quote the same words at the same place, or
 * words that are missing from the text. Null where a quotation has no words.
 */
function sharedKey({ source, places }: Located): string | null {
  const quoted = source.quotes.map((quote) =>
    wordsOf(quote)
      .map(({ word }) => word)
      .join(' '),
  );
  const at = places.map((place) => (place.state === 'missing' ? null : place.from));
  return quoted.length === 0 || quoted.includes('')
    ? null
    : JSON.stringify([source.kind, quoted, at]);
}

/** Whether two findings may be one: two of one scan never are, since a sentence can hold two duties. */
const mayBeOne = (a: Located, b: Located): boolean =>
  a.source.section === b.source.section ? a.source.scan !== b.source.scan : a.set !== b.set;

/** Share findings with one key out over groups that are one finding each, the likest first. */
function likestTogether(alike: readonly Located[]): readonly (readonly Located[])[] {
  const pairs = alike
    .flatMap((a, i) =>
      alike
        .slice(i + 1)
        .filter((b) => mayBeOne(a, b))
        .map((b) => ({ a, b, like: likeness(a.source.finding, b.source.finding) })),
    )
    .toSorted((x, y) => y.like - x.like);
  const groupOf = new Map<Located, readonly Located[]>(alike.map((one) => [one, [one]]));
  for (const { a, b } of pairs) {
    const one = groupOf.get(a) ?? [];
    const two = groupOf.get(b) ?? [];
    if (one !== two && one.every((x) => two.every((y) => mayBeOne(x, y)))) {
      const both = [...one, ...two];
      both.forEach((member) => groupOf.set(member, both));
    }
  }
  return [...new Set(groupOf.values())];
}

/** The groups of findings that are one finding each. */
function joined(located: readonly Located[]): readonly (readonly Located[])[] {
  const byKey = new Map<string, Located[]>();
  const alone: Located[][] = [];
  for (const one of located) {
    const key = sharedKey(one);
    const alike = key === null ? undefined : byKey.get(key);
    if (key === null) {
      alone.push([one]);
    } else if (alike === undefined) {
      byKey.set(key, [one]);
    } else {
      alike.push(one);
    }
  }
  return [...alone, ...[...byKey.values()].flatMap(likestTogether)];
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

const firstLineOf = ({ places }: Located): number =>
  linesQuoted(places)?.first ?? Number.MAX_SAFE_INTEGER;

function worst(places: readonly Quotation[]): Quotation['state'] {
  const states = new Set(places.map((place) => place.state));
  if (states.has('missing')) {
    return 'missing';
  }
  return states.has('altered') ? 'altered' : 'found';
}

function wordingOf({ source }: Located): Wording {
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
  others: readonly Located[],
  sections: readonly SectionPlace[],
): Omit<JoinedFinding, 'overlaps'> {
  const { section, kind } = main.source;
  const lines = linesQuoted(main.places);
  const holds = ({ ranges }: SectionPlace): boolean =>
    lines !== null && ranges.some(({ first, last }) => lines.first >= first && lines.last <= last);
  return {
    kind,
    ...wordingOf(main),
    seenBy: [...new Set([section, ...others.map((other) => other.source.section)])].toSorted(
      (a, b) => a.localeCompare(b),
    ),
    couldSee: lines === null ? null : sections.filter(holds).length,
    quotation: worst(main.places),
    differs: main.places.flatMap((place) => (place.state === 'altered' ? place.differs : [])),
    leftOut: main.places.flatMap((place) => (place.state === 'altered' ? place.leftOut : [])),
    firstLine: lines?.first ?? null,
    lastLine: lines?.last ?? null,
    alsoSaid: others.map(wordingOf),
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
  const kept = joined(located).flatMap((group) => {
    const [main, ...others] = group.toSorted((a, b) => fullness(b) - fullness(a));
    return main === undefined ? [] : [{ main, others }];
  });
  const inOrder = kept.toSorted(
    (a, b) => firstLineOf(a.main) - firstLineOf(b.main) || fullness(b.main) - fullness(a.main),
  );
  return inOrder.map(({ main, others }) => ({
    ...report(main, others, input.sections),
    overlaps: inOrder.flatMap((other, i) =>
      other.main !== main && overlapping(main, other.main) ? [i] : [],
    ),
  }));
}
