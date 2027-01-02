/**
 * The files of rules of an ontology: its shapes, and the queries that each hold one rule.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { RuleQuery } from '@oaknational/graph-validate';
import type { Result } from '@oaknational/result';

import { withSlashes } from '../core/path-separators.js';
import {
  LEFT_BY_MACOS,
  type ReadError,
  type ReadingFileSystem,
  type TextFile,
} from '../core/read-files.js';
import { readTree } from '../core/read-tree.js';

/** How the name of a file that holds one query ends. */
export const QUERY_ENDING = '.rq';

/**
 * Read the files of one folder of rules, which has to be there: without it, everything would pass.
 *
 * Anything else in it is refused, since it may be a rule under another ending, but for what
 * macOS writes into a folder.
 */
export async function readRuleFolder(
  fileSystem: ReadingFileSystem,
  folder: string,
  ending: string,
): Promise<Result<readonly TextFile[], ReadError>> {
  return readTree(
    fileSystem,
    folder,
    (name) => name.endsWith(ending),
    (name) =>
      name === LEFT_BY_MACOS
        ? undefined
        : `is no rule: each file of rules in ${withSlashes(folder)} ends in ${ending}. Rename it if it holds rules, or move it out of there.`,
  );
}

/** A rule that is a query has the name of its file, after what the addresses of its rules start with. */
export function toRuleQuery({ path, text }: TextFile, base: string): RuleQuery {
  return { rule: `${base}${posix.basename(path, QUERY_ENDING)}`, text };
}
