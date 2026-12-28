/**
 * What the `plans` command leaves behind when it is asked for the way up from one plan.
 *
 * @packageDocumentation
 */

import { ok } from '@oaknational/result';

import { askWayUp, readAnswerQueries } from './answer-queries.js';
import type { PlanCheck } from './check-plans.js';
import { couldNotRun, type CommandInput, type CommandResult } from './command-result.js';
import { printCheck } from './print.js';

const NOTHING_KNOWN = 'No way up is printed: no plan is known while a file cannot be read.';

/** The way up from one plan, under the errors where there are any, in place of every other answer. */
export async function reportWayUp(
  checked: PlanCheck,
  end: string,
  { cwd, fileSystem }: Pick<CommandInput, 'cwd' | 'fileSystem'>,
): Promise<CommandResult> {
  const { faults, graph } = checked;
  const queries = await readAnswerQueries(cwd, fileSystem);
  if (!queries.ok) {
    return couldNotRun(queries.error);
  }
  const way = graph === undefined ? ok([NOTHING_KNOWN]) : askWayUp(graph, queries.value, end);
  if (!way.ok) {
    return couldNotRun(way.error);
  }
  return faults.length === 0
    ? { exitCode: 0, output: way.value, errors: [] }
    : { exitCode: 1, output: [...printCheck(checked), '', ...way.value], errors: [] };
}
