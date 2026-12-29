/**
 * What an entry tells beside its text: that one thing waits for another, or that it does not.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import { isA, shown, type Said } from './turtle-subjects.js';
import { PLAN } from './vocabulary.js';

/** What an entry tells: its class, the word of the property that leads to it, and how a person is told it. */
const TOLD = [
  { type: `${PLAN}ToldWait`, by: 'tellsWait', name: 'The wait' },
  { type: `${PLAN}ToldNoWait`, by: 'tellsNoWait', name: 'The `ToldNoWait`' },
] as const;

/** The classes of what an entry tells. */
export const TOLD_TYPES: readonly string[] = TOLD.map(({ type }) => type);

/**
 * Name each wait, and each thing that does not wait, that no entry tells as what it is.
 *
 * @param ofEntries - all that the file says of its entries
 */
export function refuseUntold(said: Said, ofEntries: readonly Quad[], faults: string[]): void {
  const subjects = [...said.values()];
  for (const { type, by, name } of TOLD) {
    const told = new Set(
      ofEntries
        .filter(({ predicate }) => predicate.value === PLAN + by)
        .map(({ object }) => object.value),
    );
    for (const [first] of subjects.filter((own) => isA(own, type))) {
      if (first !== undefined && !told.has(first.subject.value)) {
        faults.push(
          `${name} ${shown(first.subject)} is told by no entry. Name it by \`${by}\` in the entry that tells it, or take it out.`,
        );
      }
    }
  }
}
