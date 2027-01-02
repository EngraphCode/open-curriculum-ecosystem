/**
 * How what the rules find in a set differs from what its case says.
 *
 * @packageDocumentation
 */

import { typeSafeEntries } from '@oaknational/type-helpers';

import type { Found, PlanFault } from '../check-plans.js';
import { inOrder } from '../in-order.js';
import type { NotCertain } from '../not-certain.js';

/** The name of a finding, as a case writes it. */
const nameOf = ({ rule, place }: PlanFault): string => `${rule} at ${place}`;

/** The same of a finding that is not certain, which says by its name alone whether it asks for a review. */
const nameOfUncertain = (fault: NotCertain<PlanFault>): string =>
  fault.asksForReview === true ? `${nameOf(fault)}, for a review` : nameOf(fault);

/** What is said of a set by each kind of finding, where a case wants it and where it does not. */
const SAID = {
  faults: { missing: 'is not refused by', extra: 'is refused by' },
  toReview: { missing: 'is asked for no review by', extra: 'is asked for a review by' },
  notCertain: { missing: 'is not told, as not certain, of', extra: 'is told, as not certain, of' },
} as const;

/** How what was found of one kind, by its names, differs from what is wanted, as lines, or nothing. */
function differences(
  found: readonly string[],
  wanted: readonly string[],
  { missing, extra }: (typeof SAID)[keyof typeof SAID],
): readonly string[] {
  const names = new Set(found);
  return [
    ...[...new Set(wanted)].filter((name) => !names.has(name)).map((name) => `${missing} ${name}`),
    ...[...names].filter((name) => !wanted.includes(name)).map((name) => `${extra} ${name}`),
  ].toSorted(inOrder);
}

/** All that is found in a set: what is certain, in its two kinds, and what may follow from a file not read whole. */
interface FoundInSet extends Found {
  readonly notCertain: readonly NotCertain<PlanFault>[];
}

/**
 * What a set has to be refused for, for what a review is asked, what is found and is not certain, and what the
 * messages have to hold.
 */
export interface Wanted {
  readonly faults: readonly string[];
  readonly toReview: readonly string[];
  readonly notCertain: readonly string[];
  /** For a finding of any kind, by its rule and its place, its message. */
  readonly says: Readonly<Record<string, string>>;
}

/** What a twin wants, and every other set that is of plans that may stand. */
export const NOTHING: Wanted = { faults: [], toReview: [], notCertain: [], says: {} };

/** Each message that is not as the case has it, as a line. */
const saidOtherwise = (faults: readonly PlanFault[], says: Wanted['says']): readonly string[] =>
  typeSafeEntries(says).flatMap(([name, wanted]) =>
    faults
      .filter((fault) => nameOf(fault) === name && fault.message !== wanted)
      .map(({ message }) => `is told by ${name}: ${message}`),
  );

/** How what was found in a set, of every kind, differs from what is wanted, as lines, or nothing. */
export const otherwiseThan = (
  { faults, toReview, notCertain }: FoundInSet,
  wanted: Wanted,
): readonly string[] => [
  ...differences(faults.map(nameOf), wanted.faults, SAID.faults),
  ...differences(toReview.map(nameOf), wanted.toReview, SAID.toReview),
  ...differences(notCertain.map(nameOfUncertain), wanted.notCertain, SAID.notCertain),
  ...saidOtherwise([...faults, ...toReview, ...notCertain], wanted.says),
];

/**
 * The faults without those that say only that a plan of a case is a page. The cases are typed as pages, which are
 * short to read, and every page is refused for its prose. So only a case that names this fault is held to it. What is
 * not certain is looked at whole, so there a case names this fault too.
 */
export const notOfPages = (
  faults: readonly PlanFault[],
  wanted: readonly string[],
): readonly PlanFault[] =>
  faults.filter(
    (fault) =>
      fault.rule !== 'prose-not-in-entries' ||
      !fault.place.endsWith('.md') ||
      wanted.includes(nameOf(fault)),
  );
