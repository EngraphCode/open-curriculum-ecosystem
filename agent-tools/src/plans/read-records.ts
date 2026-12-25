/**
 * The files that a plan links to by their ids, and that are no plans: the decision records of a
 * repository, and its things in use.
 *
 * @packageDocumentation
 */

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { ok, type Result } from '@oaknational/result';

import { readTree, type PlanFileSystem, type ReadError } from './file-system.js';
import type { Root } from './read-roots.js';

/** A front matter that says that its file is a decision record, or a thing in use. */
const IS_RECORD =
  /^---\r?\n(?:(?!---\r?\n).*\r?\n)*?type:\s*(?:DecisionRecord|ThingInUse)\s*\r?\n/u;

/**
 * Read every decision record and thing in use under each folder: each `.md` file, at any depth,
 * whose front matter gives one of the two as its `type`. Any other file is passed over, and a plan that links to it is refused.
 */
export async function readRecords(
  roots: readonly Root[],
  fileSystem: PlanFileSystem,
): Promise<Result<readonly PlanText[], ReadError>> {
  const records: PlanText[] = [];
  for (const { repository, folder } of roots) {
    const files = await readTree(fileSystem, folder, (name) => name.endsWith('.md'));
    if (!files.ok) {
      return files;
    }
    records.push(
      ...files.value
        .filter(({ text }) => IS_RECORD.test(text))
        .map((file) => ({ repository, ...file, isRecord: true })),
    );
  }
  return ok(records);
}
