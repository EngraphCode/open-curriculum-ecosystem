/**
 * Whether a place that a plan names is there, in the checkout of its repository, and which plans it holds.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import type { GitRunner } from '../coordination/git.js';
import { readOneUnlinked, type FolderEntry, type PlanFileSystem } from './file-system.js';
import { holdsPlan, isMarkdown } from './find-plans.js';
import { PASSED_OVER } from './plan-lists.js';
import type { PlanWords } from './plan-words.js';
import { isTurtle } from './turtle-page.js';

/** The repositories whose files can be looked in, and a way to look. */
export interface PlaceFinder {
  readonly repositories: readonly string[];
  /** Whether `<repository>/<path>` is there: a folder where it ends in `/`, and a file where it does not. */
  readonly isThere: (place: string) => Promise<boolean>;
  /** Whether git holds `<repository>/<path>` at a commit: a folder where it ends in `/`, and a file where it does not. */
  readonly wasThere: (place: string, commit: string) => boolean;
  /**
   * The plans at a place, each as `<repository>/<path>`: the file itself, or those straight in the folder.
   * A place among the old plans that are passed over is given as it is, whether it is there or not.
   */
  readonly plansAt: (place: string) => Promise<readonly string[]>;
}

/** Whether `<repository>/<path>` leads to the folder of old plans that is passed over, or into it, in whatever letter case. */
export const isOfOldPlans = (place: string): boolean =>
  `${place.slice(place.indexOf('/') + 1).toLowerCase()}/`.startsWith(PASSED_OVER);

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

/** With what the plans at a place are looked for. */
interface Looking {
  readonly fileSystem: PlanFileSystem;
  readonly inFolder: (folder: string) => Promise<readonly FolderEntry[]>;
  readonly words: PlanWords;
}

/** Look for the plans at a place in the checkout of its repository. */
function plansIn(
  checkouts: ReadonlyMap<string, string>,
  { fileSystem, inFolder, words }: Looking,
): PlaceFinder['plansAt'] {
  const isPlanAt = async (place: string): Promise<boolean> => {
    const at = place.indexOf('/');
    const top = checkouts.get(place.slice(0, at));
    if (top === undefined || !(isMarkdown(place) || isTurtle(place))) {
      return false;
    }
    const file = await readOneUnlinked(fileSystem, top, place.slice(at + 1));
    // A file that is there and cannot be read may hold a plan, and is not passed over in silence.
    return file.ok ? holdsPlan(file.value, words) : file.error.name !== 'missing-file';
  };
  const filesAt = async (place: string): Promise<readonly string[]> => {
    const [repository = '', ...rest] = place.split('/');
    const top = checkouts.get(repository);
    if (top === undefined || !place.endsWith('/')) {
      return [place];
    }
    const entries = await inFolder(path.join(top, ...rest.filter((name) => name !== '')));
    return entries.filter(({ isFile }) => isFile).map(({ name }) => `${place}${name}`);
  };
  return async (place) => {
    if (isOfOldPlans(place)) {
      return [place];
    }
    const plans: string[] = [];
    for (const file of await filesAt(place)) {
      if (await isPlanAt(file)) {
        plans.push(file);
      }
    }
    return plans;
  };
}

/** The whole id of a commit. Anything else is no name that git is asked for. */
const COMMIT = /^[0-9a-f]{40}$/u;

/** Ask git whether it holds a place at a commit, in the checkout of its repository. */
function heldIn(
  checkouts: ReadonlyMap<string, string>,
  runGit: GitRunner,
): PlaceFinder['wasThere'] {
  return (place, commit) => {
    const at = place.indexOf('/');
    const top = checkouts.get(place.slice(0, at));
    const inside = place.slice(at + 1).replace(/\/$/u, '');
    if (top === undefined || inside === '' || !COMMIT.test(commit)) {
      return false;
    }
    const kind = runGit(['cat-file', '-t', `${commit}^{commit}:${inside}`], top);
    return kind.ok && kind.value.trim() === (place.endsWith('/') ? 'tree' : 'blob');
  };
}

/**
 * Look for places in the checkout of each repository.
 *
 * Each name on the way is compared with what its folder holds, letter for letter, since
 * a file system that ignores capitals would find a name that another computer does not.
 *
 * @param checkouts - the folder of each repository's checkout, by the repository's name
 * @param words - the words by which a file is known for a plan
 * @param runGit - git, which is asked for a place at a commit
 */
export function placesIn(
  checkouts: ReadonlyMap<string, string>,
  fileSystem: PlanFileSystem,
  words: PlanWords,
  runGit: GitRunner,
): PlaceFinder {
  const read = new Map<string, Promise<readonly FolderEntry[]>>();
  const inFolder = async (folder: string): Promise<readonly FolderEntry[]> => {
    const entries = read.get(folder) ?? entriesOf(fileSystem, folder);
    read.set(folder, entries);
    return entries;
  };
  return {
    repositories: [...checkouts.keys()],
    plansAt: plansIn(checkouts, { fileSystem, inFolder, words }),
    wasThere: heldIn(checkouts, runGit),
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
