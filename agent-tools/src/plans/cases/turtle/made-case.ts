/**
 * A case as it is kept once its plans are Turtle: what it makes of each plan, by statements, and its
 * changes to all else as they were.
 *
 * @packageDocumentation
 */

import { fileOf } from '../../places.js';
import type { Change } from '../case-form.js';
import type { LaidCase } from '../lay-case.js';
import { turtleFile, type BaseTurtle, type InTurtle } from './read-back.js';

/** A case with its plans in Turtle. Each version in it is the one that the stamp gave. */
export interface MadeCase {
  /** The changes to what is no plan: the ontology, the records, the goals, the lists and the places. */
  readonly beside: readonly Change[];
  /** The plans of the base set that are not there today. */
  readonly takesOut: readonly string[];
  readonly today: InTurtle['edits'];
  /** Every plan that main held. */
  readonly mainHeld: readonly string[];
  readonly main: InTurtle['edits'];
}

/** The changes that are seen in the plans as they stand at the end. */
const SEEN_IN_PLANS = ['mainHeldThis', 'keep', 'agree', 'copy', 'before'] as const;

/** The file that a change is to, where it is to one that may be a plan. */
function changedFile(change: Change): string | undefined {
  if ('in' in change) {
    return change.in;
  }
  if ('move' in change) {
    return change.move;
  }
  if ('remove' in change) {
    return change.remove;
  }
  return 'write' in change ? change.write : undefined;
}

/** What is kept of a case. */
export function madeCase(
  changes: readonly Change[],
  { plans, main }: Pick<LaidCase, 'plans' | 'main'>,
  base: BaseTurtle,
  { today, then }: { readonly today: InTurtle; readonly then: InTurtle },
): MadeCase {
  const now = new Set(plans.map((plan) => turtleFile(fileOf(plan))));
  const mainHeld = main.map((plan) => turtleFile(fileOf(plan)));
  const files = new Set([...now, ...mainHeld, ...base.keys()]);
  const isOfPlans = (change: Change): boolean => {
    const file = changedFile(change);
    return (
      SEEN_IN_PLANS.some((name) => name in change) ||
      (file !== undefined && files.has(turtleFile(file)))
    );
  };
  return {
    beside: changes.filter((change) => !isOfPlans(change)),
    takesOut: [...base.keys()].filter((file) => !now.has(file)),
    today: today.edits,
    mainHeld,
    main: then.edits,
  };
}
