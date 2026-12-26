/**
 * The files that a plan links to by their ids, and that are no plans: the decision records of a
 * repository, and its things in use.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { readTree } from './file-system.js';
import { isMarkdown, isRecordText } from './find-plans.js';
import { checkoutOf, type Sources } from './read-lists.js';
import { planIn, type Root } from './read-roots.js';

/**
 * Read every decision record and thing in use under each folder: each Markdown file, at any depth,
 * whose front matter gives one of the two as its `type`. Any other file is passed over here, and a
 * plan that links to it is refused. A plan among them is found with the other plans of its checkout.
 */
export async function readRecords(
  roots: readonly Root[],
  sources: Pick<Sources, 'fileSystem' | 'runGit'>,
): Promise<Result<readonly PlanText[], CouldNotRunError>> {
  const records: PlanText[] = [];
  for (const root of roots) {
    const files = await readTree(sources.fileSystem, root.folder, isMarkdown);
    if (!files.ok) {
      return files;
    }
    const checkout = checkoutOf(root, sources);
    if (!checkout.ok) {
      return checkout;
    }
    const { plansFolder } = checkout.value;
    records.push(
      ...files.value
        .filter(({ text }) => isRecordText(text))
        .map(({ path, text }) => ({
          ...planIn(root.repository, checkout.value, { path: posix.join(plansFolder, path), text }),
          isRecord: true,
        })),
    );
  }
  return ok(records);
}
