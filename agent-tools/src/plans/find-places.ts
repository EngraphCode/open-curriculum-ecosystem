/**
 * Whether a place that a plan names is there, in the checkout of its repository.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import type { FolderEntry, PlanFileSystem } from './file-system.js';

/** The repositories whose files can be looked in, and a way to look. */
export interface PlaceFinder {
  readonly repositories: readonly string[];
  /** Whether `<repository>/<path>` is there: a folder where it ends in `/`, and a file where it does not. */
  readonly isThere: (place: string) => Promise<boolean>;
}

/** What a folder holds, or nothing where it is no folder or cannot be read. */
async function entriesOf(
  fileSystem: PlanFileSystem,
  folder: string,
): Promise<readonly FolderEntry[]> {
  try {
    return await fileSystem.readdir(folder);
  } catch {
    return [];
  }
}

/**
 * Look for places in the checkout of each repository.
 *
 * Each name on the way is compared with what its folder holds, letter for letter, since
 * a file system that ignores capitals would find a name that another computer does not.
 *
 * @param checkouts - the folder of each repository's checkout, by the repository's name
 */
export function placesIn(
  checkouts: ReadonlyMap<string, string>,
  fileSystem: PlanFileSystem,
): PlaceFinder {
  const read = new Map<string, Promise<readonly FolderEntry[]>>();
  const inFolder = async (folder: string): Promise<readonly FolderEntry[]> => {
    const entries = read.get(folder) ?? entriesOf(fileSystem, folder);
    read.set(folder, entries);
    return entries;
  };
  return {
    repositories: [...checkouts.keys()],
    isThere: async (place) => {
      const [repository = '', ...rest] = place.split('/');
      const names = rest.filter((name) => name !== '');
      let folder = checkouts.get(repository);
      for (const [index, name] of names.entries()) {
        if (folder === undefined) {
          return false;
        }
        const entry = (await inFolder(folder)).find((one) => one.name === name);
        const isLast = index === names.length - 1;
        if (entry?.isDirectory !== (!isLast || place.endsWith('/'))) {
          return false;
        }
        folder = path.join(folder, name);
      }
      return folder !== undefined;
    },
  };
}
