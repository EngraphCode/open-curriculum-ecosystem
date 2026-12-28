/**
 * What a run asked for, held against what came back, so that nothing goes missing in silence.
 *
 * @packageDocumentation
 */

import { BRIEFS, USUAL_BRIEFS } from '../briefs.js';
import { numbered } from './run-args.js';

/** How the briefs are given out: one to each scanner, or all of them to one scanner of a section. */
export const BRIEF_FORMS = ['one-kind', 'all-kinds'] as const;

/** The work of one scanner. */
interface Scan {
  readonly section: string;
  readonly briefs: typeof BRIEFS;
  /** The names of the pairs of the section and a brief that this scan covers. */
  readonly pairs: readonly string[];
}

/** Refuse names that stand for nothing. */
function refuseUnknown(what: string, named: readonly string[], known: readonly string[]): void {
  const unknown = named.filter((name) => !known.includes(name));
  if (unknown.length > 0) {
    throw new RangeError(`the argument "${what}" names nothing by: ${unknown.join(', ')}`);
  }
}

/**
 * The scans that one workflow runs. Whole scans are shared out over the parts. A run that names
 * neither `kinds` nor `only` looks for the usual kinds.
 */
export function chooseScans(run: {
  readonly brief: (typeof BRIEF_FORMS)[number];
  readonly sections: number;
  readonly kinds: readonly string[];
  readonly only: readonly string[];
  readonly part: number;
  readonly parts: number;
}): readonly Scan[] {
  const sections = numbered('s', run.sections);
  refuseUnknown(
    'kinds',
    run.kinds,
    BRIEFS.map(({ kind }) => kind),
  );
  refuseUnknown(
    'only',
    run.only,
    sections.flatMap((section) => BRIEFS.map(({ kind }) => `${section} ${kind}`)),
  );
  if (run.part > run.parts) {
    throw new RangeError(`the argument "part" is ${run.part}, and there are ${run.parts} parts`);
  }
  const offered = run.kinds.length === 0 && run.only.length === 0 ? USUAL_BRIEFS : BRIEFS;
  const asked = (section: string, kind: string): boolean =>
    (run.kinds.length === 0 || run.kinds.includes(kind)) &&
    (run.only.length === 0 || run.only.includes(`${section} ${kind}`));
  return sections
    .flatMap((section) => {
      const briefs = offered.filter(({ kind }) => asked(section, kind));
      const groups = run.brief === 'all-kinds' ? [briefs] : briefs.map((brief) => [brief]);
      return groups.map((group) => ({
        section,
        briefs: group,
        pairs: group.map(({ kind }) => `${section} ${kind}`),
      }));
    })
    .filter(({ pairs }) => pairs.length > 0)
    .filter((_, i) => i % run.parts === run.part - 1);
}

/** The numbers of the gaps, from 1, that no judge gave a verdict on. */
export function withoutVerdict(
  gaps: number,
  checked: readonly ({ readonly verdicts: readonly { readonly n: number }[] } | null)[],
): readonly number[] {
  const judged = new Set(checked.flatMap((one) => one?.verdicts ?? []).map(({ n }) => n));
  return Array.from({ length: gaps }, (_, i) => i + 1).filter((n) => !judged.has(n));
}

/** The texts, named in groups with spaces between, that no judge scored. */
export function notScored(
  groups: readonly string[],
  scored: readonly ({ readonly scores: readonly { readonly text: string }[] } | null)[],
): readonly string[] {
  const done = new Set(scored.flatMap((one) => one?.scores ?? []).map(({ text }) => text));
  return groups.flatMap((group) => group.split(' ')).filter((text) => !done.has(text));
}

/** What the comparers held, against the items that the run named; null where it named none. */
export function againstItems(
  items: readonly string[],
  held: readonly { readonly item: string }[],
): {
  readonly not_held: readonly string[] | null;
  readonly unknown_items: readonly string[] | null;
} {
  if (items.length === 0) {
    return { not_held: null, unknown_items: null };
  }
  const named = new Set(held.map(({ item }) => item));
  const known = new Set(items);
  return {
    not_held: items.filter((item) => !named.has(item)),
    unknown_items: [...named].filter((item) => !known.has(item)),
  };
}
