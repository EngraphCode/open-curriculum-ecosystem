/**
 * With which others the plans of each repository of a case are read.
 *
 * @packageDocumentation
 */

import type { RepositoryList } from '../list-facts.js';

/** The list of each repository that is read. One of which a case says nothing is read by itself. */
export const listsOf = ({
  repositories,
  readWith,
}: {
  readonly repositories: ReadonlySet<string>;
  readonly readWith: ReadonlyMap<string, readonly string[]>;
}): readonly RepositoryList[] =>
  [...repositories].map((repository) => ({
    repository,
    readWith: readWith.get(repository) ?? [repository],
  }));
