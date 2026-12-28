/**
 * The way up from one plan of a case, compared word for word.
 *
 * @packageDocumentation
 */

import { askWayUp, type AnswerQueries } from '../answer-queries.js';
import type { PlanningGraph } from '../build-graph.js';
import type { PrintCase } from './case-form.js';

/** Say how the way up from a plan differs from what the case says, where it speaks of one. */
export function wayUpDiffers(
  name: string,
  up: PrintCase['up'],
  graph: PlanningGraph,
  queries: AnswerQueries,
): readonly string[] {
  if (up === undefined) {
    return [];
  }
  const way = askWayUp(graph, queries, up.plan);
  if (!way.ok) {
    return [`${name} cannot be made: ${way.error.message}`];
  }
  const lines = way.value.join('\n');
  return lines === up.prints.join('\n') ? [] : [`${name} has as the way up: ${lines}`];
}
