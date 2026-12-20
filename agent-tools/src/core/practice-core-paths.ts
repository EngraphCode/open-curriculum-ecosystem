/**
 * Which repository paths are members of the Practice Core package.
 *
 * The Core lives in `.agent/practice-core/`, with one member kept outside that
 * folder: the roles, at `.agent/sub-agents/roles.md`, beside the agent
 * definitions that instantiate them (PDR-144). Every gate that holds the Core
 * to its portability rule asks this module, so moving a member changes one
 * place.
 *
 * @packageDocumentation
 */

/** The Core folder, as a repo-relative prefix. */
export const PRACTICE_CORE_PREFIX = '.agent/practice-core/';

/** The Core members kept outside the Core folder, as repo-relative paths. */
export const PRACTICE_CORE_OUTSIDE_MEMBERS: ReadonlySet<string> = new Set([
  '.agent/sub-agents/roles.md',
]);

/** True when a repo-relative path is a member of the Practice Core package. */
export const isPracticeCorePath = (relativePath: string): boolean =>
  relativePath.startsWith(PRACTICE_CORE_PREFIX) || PRACTICE_CORE_OUTSIDE_MEMBERS.has(relativePath);
