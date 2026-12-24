/**
 * The names that the caller gives to its repositories. Each becomes part of an
 * address in every one of its files, so it is checked once, before any file.
 *
 * @packageDocumentation
 */

import type { FrontMatterError, PlanText } from './types.js';

/** What a repository's name may hold, alone or after its owner's name. */
const NAME = /^[\w.-]+(?:\/[\w.-]+)*$/u;

/** Give one fault for each name that can be no part of an address. */
export function badRepositories(files: readonly PlanText[]): readonly FrontMatterError[] {
  const names = new Set(files.map(({ repository }) => repository));
  return [...names]
    .filter((repository) => !NAME.test(repository))
    .map((repository) => {
      const rule = 'use letters, digits, ".", "_" and "-", with "/" between two names';
      const message = `The repository name "${repository}" can be no part of an address: ${rule}.`;
      return { name: 'bad-repository', repository, message };
    });
}
