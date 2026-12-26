/**
 * The refusal of one id that main has in two repositories. Everything on main stands under its id in one
 * graph, so two plans with one id would be read there as one plan that says what both of them say.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { ANOTHER_COMMIT } from './main-graph.js';
import type { OnMain } from './main-plans.js';
import { fileOf } from './places.js';
import { onOneLine } from './print.js';
import { PLAN_BASE } from './vocabulary.js';

/** Refuse what main held of all the repositories, where a plan or a part of one has the id of another. */
export function refuseOneIdTwice(
  main: readonly Pick<OnMain, 'graph'>[],
): Result<undefined, CouldNotRunError> {
  const files = new Map<string, readonly string[]>();
  for (const { graph } of main) {
    for (const [address, origin] of graph.origins) {
      files.set(address, [...(files.get(address) ?? []), fileOf(origin)]);
    }
  }
  const twice = [...files]
    .filter(([address, held]) => address.startsWith(PLAN_BASE) && held.length > 1)
    .map(([address, held]) => `${address.slice(PLAN_BASE.length)} in ${held.join(' and ')}`);
  return twice.length === 0
    ? ok(undefined)
    : err({
        name: 'one-id-twice-on-main',
        message: onOneLine(
          `Main has one id in more than one repository, so what it held of the two would be read as one plan: ${twice.join('; ')}. Give one of them an id of its own there, or take it out. ${ANOTHER_COMMIT}`,
        ),
      });
}
