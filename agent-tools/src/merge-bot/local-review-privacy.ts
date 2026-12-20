import { err, ok, type Result } from '@oaknational/result';

import type { ScopedContentBlockGroup } from '../hook-policy/types.js';
import {
  findMachineLocalPathHits,
  selectMachineLocalBlock,
} from '../validators/machine-local-paths/validate-no-machine-local-paths-helpers.js';

/**
 * The one class of private content in a local review's report that a
 * program can see: a machine-local path. A report goes on the pull request
 * whole, and a path into the poster's machine names its user and its
 * layout. The verb refuses a report that contains the home directory, the
 * checkout's absolute root, or a path the repository's machine-local-path
 * policy names (the `machine-local-path` block of `.agent/hooks/policy.json`,
 * the patterns the tracked-file validator and the write hook enforce). The
 * home and the root are given to it, composed at the command line; nothing
 * here reads the machine. A refusal names the kind of path, never the path.
 * Reading the report for anything else private stays the poster's duty.
 * Pure.
 *
 * @packageDocumentation
 */

/** What the check is given: the home directory, the checkout's root, and the policy's patterns. */
export interface MachineLocalPaths {
  readonly home: string;
  readonly checkoutRoot: string;
  readonly patterns: readonly string[];
}

/** The kind of machine-local path a report contains, as the refusal names it. */
type MachineLocalKind =
  "the checkout's absolute root" | 'the home directory' | 'a user-home or machine-temp path';

/** Whether a given path can be looked for: absolute, and more than the filesystem root. */
function isSearchable(path: string): boolean {
  return path.startsWith('/') && path.length > 1;
}

/**
 * The kind of the first machine-local path a report contains, looked for in
 * this order: the checkout's root (which may lie under the home directory),
 * the home directory, then the policy's patterns.
 *
 * @param report - The reviewer's report.
 * @param paths - The home directory, the checkout's root, and the patterns.
 * @returns the kind, or undefined when the report contains none
 */
export function machineLocalFault(
  report: string,
  paths: MachineLocalPaths,
): MachineLocalKind | undefined {
  if (isSearchable(paths.checkoutRoot) && report.includes(paths.checkoutRoot)) {
    return "the checkout's absolute root";
  }
  if (isSearchable(paths.home) && report.includes(paths.home)) {
    return 'the home directory';
  }
  return findMachineLocalPathHits('report', report, paths.patterns).length > 0
    ? 'a user-home or machine-temp path'
    : undefined;
}

/**
 * The patterns of the policy's machine-local-path block.
 *
 * @param blocks - The policy's scoped content blocks.
 */
export function machineLocalPatternsOf(
  blocks: readonly ScopedContentBlockGroup[],
): Result<readonly string[], Error> {
  const block = selectMachineLocalBlock(blocks);
  return block === undefined
    ? err(new Error('no machine-local-path block in .agent/hooks/policy.json'))
    : ok(block.patterns);
}
