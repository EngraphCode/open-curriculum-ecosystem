/**
 * The lists of each repository of a case.
 *
 * @packageDocumentation
 */

import type { RepositoryList } from '../list-facts.js';

/** The list of each repository that is read. One of which a case says nothing is read by itself. */
export const listsOf = ({
  repositories,
  lists,
}: {
  readonly repositories: ReadonlySet<string>;
  readonly lists: ReadonlyMap<string, RepositoryList>;
}): readonly RepositoryList[] =>
  [...repositories].map(
    (repository) => lists.get(repository) ?? { repository, readWith: [repository], leaves: [] },
  );
