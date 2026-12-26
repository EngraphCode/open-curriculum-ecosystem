/**
 * What is known of main for one repository, once it was read or could not be.
 *
 * @packageDocumentation
 */

import type { FrontMatterGraph } from '@oaknational/graph-ingest/front-matter';

import type { PlanLists } from './plan-lists.js';

/** What main held of one repository. */
export interface OnMain {
  readonly repository: string;
  /** The commit of main that was read, or nothing where main begins with the one that is checked out. */
  readonly commit: string | undefined;
  /** Whether main itself is checked out, so that this is what it held before its last merge. */
  readonly isMainItself: boolean;
  /** Its lists, or nothing where main had none there, and those of today are used. */
  readonly lists: PlanLists | undefined;
  /** How many plans lay there in each folder that is left to another check today, by the folder. */
  readonly leftToAnother: ReadonlyMap<string, number>;
  /** The id that a file had there, by its path now from the folder of plans, also where it was moved. */
  readonly ids: ReadonlyMap<string, string>;
  /** What its plans say, as far as today's form can hold it. */
  readonly graph: FrontMatterGraph;
  /** Why nothing was compared, where no plan is here and no one commit of main could be told. */
  readonly notCompared?: string;
}
