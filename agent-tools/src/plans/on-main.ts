/**
 * What is known of main for one repository, once it was read or could not be.
 *
 * @packageDocumentation
 */

import type { FrontMatterGraph } from '@oaknational/graph-ingest/front-matter';

import type { GoalFileThen } from './goals/read-goals.js';
import type { PlanLists } from './plan-lists.js';
import type { Unread } from './unread.js';

/** What main held of one repository. */
export interface OnMain {
  readonly repository: string;
  /** The commit of main that was read, or nothing where main begins with the one that is checked out. */
  readonly commit: string | undefined;
  /** Whether main itself is checked out as it was committed, so that this is what it held before its last merge. */
  readonly isMainItself: boolean;
  /** Its lists, or nothing where main had none there, and those of today are used. */
  readonly lists: PlanLists | undefined;
  /** The id that a file had there, by its path now from the folder of plans, also where it was moved. */
  readonly ids: ReadonlyMap<string, string>;
  /** What its plans say, as far as today's form can hold it. */
  readonly graph: FrontMatterGraph;
  /** Its files of goals. */
  readonly goals: readonly GoalFileThen[];
  /** Each file there that cannot be read as the plan that it is. */
  readonly unread: readonly Unread[];
}
