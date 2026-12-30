/**
 * The one way in which the check and the stamp load the pages of plans. The page of a plan in Turtle
 * is made by the program, so a line of it is in no file that a person can open, and none is told.
 *
 * @packageDocumentation
 */

import {
  loadFrontMatter,
  type FrontMatterError,
  type FrontMatterGraph,
  type FrontMatterOptions,
  type PlanText,
} from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import { isTurtle } from './turtle-page.js';

/** What is said of a file, or of none. */
interface Told {
  readonly path?: string;
  readonly message: string;
}

/** What is said of a file, without the lines of its page where the file is Turtle. */
export const withoutLines = <T extends Told>(told: T): T =>
  told.path !== undefined && isTurtle(told.path)
    ? {
        ...told,
        message: told.message
          .replace(/^Line \d+: /u, '')
          .replace(/ Line \d+ (?=makes a heading of the text above it\.)/u, ' A line under it '),
      }
    : told;

/** Load pages, and tell the line of a fault only where the page is the file itself. */
export async function loadPlans(
  files: readonly PlanText[],
  options: FrontMatterOptions,
): Promise<Result<FrontMatterGraph, readonly FrontMatterError[]>> {
  const loaded = await loadFrontMatter(files, options);
  if (!loaded.ok) {
    return err(loaded.error.map(withoutLines));
  }
  const { typed, leftOut } = loaded.value;
  return ok({
    ...loaded.value,
    typed: typed.filter(({ path }) => !isTurtle(path)),
    leftOut: leftOut.map(withoutLines),
  });
}
