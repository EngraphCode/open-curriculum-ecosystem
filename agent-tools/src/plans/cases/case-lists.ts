/**
 * With which others the plans of each repository of a case are read, and whose register of requests is.
 *
 * @packageDocumentation
 */

import type { RepositoryList } from '../list-facts.js';
import { repositoryOf } from './stamp-case.js';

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

/** The repositories that have a request, and so a register that was read. */
export const registersIn = (records: ReadonlyMap<string, string>): readonly string[] => [
  ...new Set(
    [...records]
      .filter(([, text]) => /^type: Request$/mu.test(text))
      .map(([file]) => repositoryOf(file)),
  ),
];
