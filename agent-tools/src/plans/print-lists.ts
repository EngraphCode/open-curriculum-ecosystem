/**
 * What the lists of each repository say, in lines for a reader: nothing is left out in silence.
 *
 * @packageDocumentation
 */

import { inOrder } from './in-order.js';
import { onOneLine } from './print.js';
import { PASSED_OVER, type PlanLists } from './plan-lists.js';

/** The lists of one repository, with what was passed over. */
export interface ReadLists {
  readonly repository: string;
  readonly lists: PlanLists;
  /** How many pages of Markdown lie in the folder that is passed over, whatever they say. */
  readonly passedOver: number;
}

function linesOf({ repository, lists, passedOver }: ReadLists): readonly string[] {
  return [
    `${repository}: read with ${lists.read_with.toSorted(inOrder).join(', ')}`,
    ...(passedOver === 0
      ? []
      : [
          `${repository}: passed over, ${String(passedOver)} ${passedOver === 1 ? 'page' : 'pages'} in ${PASSED_OVER}`,
        ]),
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
