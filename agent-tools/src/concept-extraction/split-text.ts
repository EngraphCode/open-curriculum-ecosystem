/**
 * Cuts a long text into overlapping sections for a small model to scan.
 *
 * @remarks
 * A text over the section size is cut twice: into n sections of equal width, and into n more that
 * start half a width later, the last of which runs off the end and goes on from the beginning. So
 * every line is in two sections, and every cut of the first set lies in the middle of a section
 * of the second.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { headingsAbove, leadInAbove } from './text-context.js';

/** Lines of the file, counted from 1, both ends included. */
export interface LineRange {
  readonly first: number;
  readonly last: number;
}

/** One section of a text. The one that wraps has two ranges, in the order in which it reads. */
export interface Section {
  readonly set: 1 | 2;
  readonly ranges: readonly LineRange[];
  /** The headings that its first line stands under, outermost first. */
  readonly headings: readonly string[];
  /** The words that lead in to the list or table that it begins inside, or null. */
  readonly leadIn: string | null;
  readonly text: string;
}

const JOIN =
  '\n=== THE END OF THE FILE. WHAT FOLLOWS IS ITS BEGINNING: the two do not run on. ===\n\n';

/** How many lines at the top are front matter: between two rules, with a key on its first line. */
function frontMatterLength(lines: readonly string[]): number {
  const first = lines.slice(1).find((line) => line.trim() !== '') ?? '';
  if (lines[0]?.trimEnd() !== '---' || !/^[\w-]+:/.test(first)) {
    return 0;
  }
  return lines.findIndex((line, i) => i > 0 && line.trimEnd() === '---') + 1;
}

/** The lines of a text, each with its line end. */
export function linesOf(text: string): readonly string[] {
  return text.split(/(?<=\n)/).filter((line) => line !== '');
}

/** The number of lines whose end lies nearest to a place, counted in characters. */
function nearestLineEnd(ends: readonly number[], place: number): number {
  const after = ends.findIndex((end) => end >= place);
  const before = after - 1;
  return place - (ends[before] ?? 0) < (ends[after] ?? 0) - place ? before : after;
}

/** The 2n places to cut, half a width apart, with the end of the text, as counts of lines. */
function cutsFor(ends: readonly number[], n: number): readonly number[] {
  const total = ends.at(-1) ?? 0;
  return Array.from({ length: 2 * n + 1 }, (_, i) => nearestLineEnd(ends, (total * i) / (2 * n)));
}

type Span = readonly [from: number, to: number];

/** The first set, then the second, whose last section wraps. Spans exclude their end. */
function spansFor(cuts: readonly number[]): { set: 1 | 2; spans: readonly Span[] }[] {
  const at = (i: number): number => cuts[i] ?? 0;
  const n = (cuts.length - 1) / 2;
  const places = Array.from({ length: n }, (_, i) => 2 * i);
  return [
    ...places.map((i) => ({ set: 1 as const, spans: [[at(i), at(i + 2)] as const] })),
    ...places.map((i) => ({
      set: 2 as const,
      spans:
        i + 2 < cuts.length - 1
          ? [[at(i + 1), at(i + 3)] as const]
          : [[at(i + 1), at(i + 2)] as const, [0, at(1)] as const],
    })),
  ];
}

/** The fewest equal sections that all keep within the size, or null where none do. */
function chooseSpans(ends: readonly number[], size: number): ReturnType<typeof spansFor> | null {
  const total = ends.at(-1) ?? 0;
  const width = (spans: readonly Span[]): number =>
    spans.reduce((sum, [from, to]) => sum + (ends[to] ?? 0) - (ends[from] ?? 0), 0) +
    (spans.length - 1) * JOIN.length;
  for (let n = Math.ceil(total / size); 2 * n < ends.length; n += 1) {
    const cuts = cutsFor(ends, n);
    const all = spansFor(cuts);
    const distinct = new Set(cuts).size === cuts.length;
    if (distinct && all.every(({ spans }) => width(spans) <= size)) {
      return all;
    }
  }
  return null;
}

/** Why a text has no equal cut within the size, and a size at which it has one. */
function whyNot(ends: readonly number[], size: number, skipped: number): string {
  const lengths = ends.slice(1).map((end, i) => end - (ends[i] ?? 0));
  const longest = Math.max(...lengths);
  let enough = 2 * size;
  while ((ends.at(-1) ?? 0) > enough && chooseSpans(ends, enough) === null) {
    enough *= 2;
  }
  return `no equal cut at line ends keeps every section within ${size} characters: line ${skipped + lengths.indexOf(longest) + 1} has ${longest} characters. Try --size ${enough}`;
}

/**
 * Split one text into its sections.
 *
 * @param text - The whole file, front matter included; that is left out of every section.
 * @param size - The most characters that a section may hold.
 */
export function splitText(text: string, size: number): Result<readonly Section[], Error> {
  if (!Number.isInteger(size) || size < 1) {
    return err(new Error(`the section size must be a positive whole number, not ${size}`));
  }
  const lines = linesOf(text);
  const skipped = frontMatterLength(lines);
  const body = lines.slice(skipped);
  const ends = [0];
  for (const line of body) {
    ends.push((ends.at(-1) ?? 0) + line.length);
  }
  const total = ends.at(-1) ?? 0;
  const whole = [{ set: 1 as const, spans: [[0, body.length] as const] }];
  const chosen = total <= size ? whole : chooseSpans(ends, size);
  if (chosen === null) {
    return err(new Error(whyNot(ends, size, skipped)));
  }
  return ok(
    chosen.map(({ set, spans }) => ({
      set,
      ranges: spans.map(([from, to]) => ({ first: skipped + from + 1, last: skipped + to })),
      headings: headingsAbove(body, spans[0]?.[0] ?? 0),
      leadIn: leadInAbove(body, spans[0]?.[0] ?? 0),
      text: spans.map(([from, to]) => body.slice(from, to).join('')).join(JOIN),
    })),
  );
}
