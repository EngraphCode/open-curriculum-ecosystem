/**
 * The lists of each repository of a case, and whose register of requests is read.
 *
 * @packageDocumentation
 */

import type { RepositoryList } from '../list-facts.js';
import { repositoryOf } from './stamp-case.js';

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

/** The repositories that have a request, and so a register that was read. */
export const registersIn = (records: ReadonlyMap<string, string>): readonly string[] => [
  ...new Set(
    [...records]
      .filter(([, text]) => /^type: Request$/mu.test(text))
      .map(([file]) => repositoryOf(file)),
  ),
];
