/**
 * The changes of a case that are about the run, and not about a file.
 *
 * @packageDocumentation
 */

import type { RepositoryList } from '../list-facts.js';
import type { Change } from './case-form.js';

/** What a case says of its run, beside the files. */
export interface RunOfCase {
  readonly before: Map<string, string>;
  readonly places: Set<string>;
  readonly unread: Set<string>;
  readonly repositories: Set<string>;
  readonly lists: Map<string, RepositoryList>;
  readonly kept: Set<string>;
}

/** Make a change that is about the run, and not about a file. */
export function aboutRun(laying: RunOfCase, change: Change): void {
  if ('place' in change) {
    laying.places.add(change.place);
  } else if ('noPlace' in change) {
    laying.places.delete(change.noPlace);
  } else if ('unread' in change) {
    laying.unread.add(change.unread);
  } else if ('repository' in change) {
    laying.repositories.add(change.repository);
  } else if ('listOf' in change) {
    const { listOf: repository, readWith, leaves } = change;
    laying.lists.set(repository, { repository, readWith, leaves });
  } else if ('before' in change) {
    laying.before.set(change.before, change.id);
  } else if ('keep' in change) {
    laying.kept.add(`${change.keep} of ${change.of}`);
  }
}
