/**
 * The changes of a case that are about the run, and not about a file.
 *
 * @packageDocumentation
 */

import { isOfOldPlans, type PlaceFinder } from '../find-places.js';
import type { RepositoryList } from '../list-facts.js';
import type { Change } from './case-form.js';

/** What a case says of its run, beside the files. */
export interface RunOfCase {
  readonly before: Map<string, string>;
  readonly places: Set<string>;
  /** Each place that git holds at a commit, as the commit, a space and the place. */
  readonly heldThen: Set<string>;
  /** The places that hold a plan which was not read. */
  readonly withPlans: Set<string>;
  readonly unread: Set<string>;
  readonly repositories: Set<string>;
  readonly lists: Map<string, RepositoryList>;
  readonly kept: Set<string>;
}

/** What is there in the run of a case, and what git held. */
export const finderOf = ({
  places,
  heldThen,
  withPlans,
  unread,
  repositories,
}: RunOfCase): PlaceFinder => ({
  repositories: [...repositories].filter((repository) => !unread.has(repository)),
  isThere: async (place) => places.has(place),
  wasThere: (place, commit) => heldThen.has(`${commit} ${place}`),
  plansAt: async (place) => (isOfOldPlans(place) || withPlans.has(place) ? [place] : []),
});

/** Let a place be there, or be held by git at a commit, with a plan in it that was not read where the case says so. */
function addPlace(
  { places, heldThen, withPlans }: RunOfCase,
  { place, holdsPlan, atCommit }: Extract<Change, { place: string }>,
): void {
  if (atCommit !== undefined) {
    heldThen.add(`${atCommit} ${place}`);
    return;
  }
  places.add(place);
  if (holdsPlan === true) {
    withPlans.add(place);
  }
}

/** Make a change that is about the run, and not about a file. */
export function aboutRun(laying: RunOfCase, change: Change): void {
  if ('place' in change) {
    addPlace(laying, change);
  } else if ('noPlace' in change) {
    laying.places.delete(change.noPlace);
  } else if ('unread' in change) {
    laying.unread.add(change.unread);
  } else if ('repository' in change) {
    laying.repositories.add(change.repository);
  } else if ('listOf' in change) {
    const { listOf: repository, readWith } = change;
    laying.lists.set(repository, { repository, readWith });
  } else if ('before' in change) {
    laying.before.set(change.before, change.id);
  } else if ('keep' in change) {
    laying.kept.add(`${change.keep} of ${change.of}`);
  }
}
