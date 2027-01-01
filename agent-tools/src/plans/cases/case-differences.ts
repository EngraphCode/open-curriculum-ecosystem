/**
 * How what the rules find in a set differs from what its case says.
 *
 * @packageDocumentation
 */

import { typeSafeEntries } from '@oaknational/type-helpers';

import type { Found, PlanFault } from '../check-plans.js';
import { inOrder } from '../in-order.js';

/** The name of a finding, as a case writes it. */
const nameOf = ({ rule, place }: PlanFault): string => `${rule} at ${place}`;

/** How what was found differs from what is wanted, as lines, or nothing. */
function differences(found: readonly PlanFault[], wanted: readonly string[]): readonly string[] {
  const names = new Set(found.map(nameOf));
  return [
    ...[...new Set(wanted)]
      .filter((name) => !names.has(name))
      .map((name) => `is not refused by ${name}`),
    ...[...names].filter((name) => !wanted.includes(name)).map((name) => `is refused by ${name}`),
  ].toSorted(inOrder);
}

/** What a set has to be refused for, and what the messages have to hold. */
export interface Wanted {
  readonly faults: readonly string[];
  /** For a finding, by its name, its message. */
  readonly says: Readonly<Record<string, string>>;
}

/** What a twin wants, and every other set that is of plans that may stand. */
export const NOTHING: Wanted = { faults: [], says: {} };

/** Each message that is not as the case has it, as a line. */
const saidOtherwise = (faults: readonly PlanFault[], says: Wanted['says']): readonly string[] =>
  typeSafeEntries(says).flatMap(([name, wanted]) =>
    faults
      .filter((fault) => nameOf(fault) === name && fault.message !== wanted)
      .map(({ message }) => `is told by ${name}: ${message}`),
  );

/** How what was found in a set differs from what is wanted, as lines, or nothing. */
export const otherwiseThan = ({ faults }: Found, wanted: Wanted): readonly string[] => [
  ...differences(faults, wanted.faults),
  ...saidOtherwise(faults, wanted.says),
];

/**
 * The faults without those that say only that a plan of a case is a page. The cases are typed as pages, which are
 * short to read, and every page is refused for its prose. So only a case that names this fault is held to it.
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
