/**
 * What a run asked for, held against what came back, so that nothing goes missing in silence.
 *
 * @packageDocumentation
 */

import { BRIEFS } from '../briefs.js';
import { numbered } from './run-args.js';

interface Pair {
  readonly section: string;
  readonly brief: (typeof BRIEFS)[number];
  readonly name: string;
}

/** Refuse names that stand for nothing. */
function refuseUnknown(what: string, named: readonly string[], known: readonly string[]): void {
  const unknown = named.filter((name) => !known.includes(name));
  if (unknown.length > 0) {
    throw new RangeError(`the argument "${what}" names nothing by: ${unknown.join(', ')}`);
  }
}

/** The pairs of a section and a brief that one scan workflow runs. */
export function choosePairs(run: {
  readonly sections: number;
  readonly kinds: readonly string[];
  readonly only: readonly string[];
  readonly part: number;
  readonly parts: number;
}): readonly Pair[] {
  const all = numbered('s', run.sections).flatMap((section) =>
    BRIEFS.map((brief) => ({ section, brief, name: `${section} ${brief.kind}` })),
  );
  refuseUnknown(
    'kinds',
    run.kinds,
    BRIEFS.map(({ kind }) => kind),
  );
  refuseUnknown(
    'only',
    run.only,
    all.map(({ name }) => name),
  );
  if (run.part > run.parts) {
    throw new RangeError(`the argument "part" is ${run.part}, and there are ${run.parts} parts`);
  }
  return all
    .filter(({ brief }) => run.kinds.length === 0 || run.kinds.includes(brief.kind))
    .filter(({ name }) => run.only.length === 0 || run.only.includes(name))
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
