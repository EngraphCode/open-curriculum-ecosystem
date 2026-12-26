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
  /** How many plans main had in each folder that is left to another check, where main was read. */
  readonly leftOnMain: ReadonlyMap<string, number>;
}

function linesOf({
  repository,
  lists,
  passedOver,
  onMain,
  leftOnMain,
}: ReadLists): readonly string[] {
  const line = (what: string, folder: string, why: string): string => {
    const before = leftOnMain.get(folder);
    const then = before === undefined ? '' : ` (${String(before)} on main)`;
    const isNew = onMain.has(folder) ? '' : ' (main does not have this entry)';
    return onOneLine(
      `${repository}: ${what}, ${String(passedOver.get(folder) ?? 0)} in ${folder}${then}: ${why}${isNew}`,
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
    ...(lists.register_of_requests === undefined
      ? []
      : [onOneLine(`${repository}: the requests are read from ${lists.register_of_requests}`)]),
  ];
}

/** The lines of every repository, in the order of their names. */
export const printLists = (read: readonly ReadLists[]): readonly string[] =>
  read.toSorted((a, b) => inOrder(a.repository, b.repository)).flatMap(linesOf);

/**
 * A line for each repository whose plans are read with no others, by its own list and by every other
 * list of the run, so that nobody takes its limits for those of a project.
 */
export const printAlone = (read: readonly ReadLists[]): readonly string[] =>
  read
    .filter(({ repository }) =>
      read.every(
        ({ lists: { read_with: names } }) => names.length === 1 || !names.includes(repository),
      ),
    )
    .map(({ repository }) =>
      onOneLine(
        `${repository}: its plans are read with no others, so each limit is counted in this repository alone, and not over a project that it is part of`,
      ),
    )
    .toSorted(inOrder);
