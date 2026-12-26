/**
 * What the lists of each repository say, in lines for a reader: nothing is left out in silence.
 *
 * @packageDocumentation
 */

import { inOrder } from './in-order.js';
import { onOneLine } from './print.js';
import type { PlanLists } from './plan-lists.js';

/** The lists of one repository, with what was passed over because of them. */
export interface ReadLists {
  readonly repository: string;
  readonly lists: PlanLists;
  /** How many plans lie in each folder that is not read, by the folder. */
  readonly passedOver: ReadonlyMap<string, number>;
  /** Every folder that the lists of the main branch name. */
  readonly onMain: ReadonlySet<string>;
}

function linesOf({ repository, lists, passedOver, onMain }: ReadLists): readonly string[] {
  const line = (what: string, folder: string, why: string): string => {
    const isNew = onMain.has(folder) ? '' : ' (main does not have this entry)';
    return onOneLine(
      `${repository}: ${what}, ${String(passedOver.get(folder) ?? 0)} in ${folder}: ${why}${isNew}`,
    );
  };
  return [
    `${repository}: read with ${lists.read_with.toSorted(inOrder).join(', ')}`,
    ...lists.left_to_another_check.map(({ folder, check }) =>
      line('left to another check', folder, check),
    ),
    ...lists.not_real.map(({ folder, reason }) =>
      line('not real, and passed over', folder, reason),
    ),
  ];
}

/** The lines of every repository, in the order of their names. */
export const printLists = (read: readonly ReadLists[]): readonly string[] =>
  read.toSorted((a, b) => inOrder(a.repository, b.repository)).flatMap(linesOf);
