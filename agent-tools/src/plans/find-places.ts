/**
 * Whether a place that a plan names is there, in the checkout of its repository, and which plans it holds.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';
import { readOneUnlinked, type FolderEntry, type PlanFileSystem } from './file-system.js';
import { filesOf, holdsPlan, isMarkdown } from './find-plans.js';
import { keyOf } from './place-key.js';
import { PASSED_OVER } from './plan-lists.js';
import type { PlanWords } from './plan-words.js';
import { linksNotRead } from './refuse-links.js';
import { isTurtle } from './turtle-page.js';

/** The repositories whose files can be looked in, and a way to look. */
export interface PlaceFinder {
  readonly repositories: readonly string[];
  /** Whether `<repository>/<path>` is there: a folder where it ends in `/`, and a file where it does not. */
  readonly isThere: (place: string) => Promise<boolean>;
  /** Whether git holds `<repository>/<path>` at a commit: a folder where it ends in `/`, and a file where it does not. */
  readonly wasThere: (place: string, commit: string) => boolean;
  /**
   * The plans at a place, each as `<repository>/<path>`: the file itself, and those in the folder of that name, at
   * any depth, among the files that git lists, in whatever letter case and with or without its `/`.
   * No link is followed, so one to a folder, or to what may be a plan, counts as a plan, also for each place behind it.
   * A place among the old plans that are passed over is given as it is, whether it is there or not.
   */
  readonly plansAt: (place: string) => Promise<readonly string[]>;
}

/** The checkout of a repository, in which places are looked for. */
export interface ListedCheckout {
  readonly top: string;
  /** Every file that git lists, by its path from there. */
  readonly files: readonly string[];
}

/** List the files of each checkout, by the repository's name. Where git does not list them, a plan could lie there unseen. */
export function listCheckouts(
  tops: ReadonlyMap<string, string>,
  runGit: GitRunner,
): Result<ReadonlyMap<string, ListedCheckout>, CouldNotRunError> {
  const checkouts = new Map<string, ListedCheckout>();
  for (const [repository, top] of tops) {
    const files = filesOf(top, runGit);
    if (!files.ok) {
      return files;
    }
    checkouts.set(repository, { top, files: files.value });
  }
  return ok(checkouts);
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

/** Ask once for each text, and keep what was found. */
function askedOnce<T>(ask: (text: string) => Promise<T>): (text: string) => Promise<T> {
  const kept = new Map<string, Promise<T>>();
  return async (text) => {
    const found = kept.get(text) ?? ask(text);
    kept.set(text, found);
    return found;
  };
}

/** A file as `<repository>/<path>`, with the form in which it is compared. */
interface Keyed {
  readonly file: string;
  readonly key: string;
}

const keyed = (repository: string, file: string): Keyed => ({
  file: `${repository}/${file}`,
  key: keyOf(`${repository}/${file}`),
});

/** Give for a repository what of its checkout is not looked into: each link that is not followed, and each folder that cannot be listed. */
const unseenIn = (
  checkouts: ReadonlyMap<string, ListedCheckout>,
  fileSystem: PlanFileSystem,
): ((repository: string) => Promise<readonly Keyed[]>) =>
  askedOnce(async (repository) => {
    const { top, files } = checkouts.get(repository) ?? { top: '', files: [] };
    const unread = await linksNotRead(top, files, fileSystem);
    return unread.map((one) => keyed(repository, one.path));
  });

/** Look for the plans at a place in the checkout of its repository. */
function plansIn(
  checkouts: ReadonlyMap<string, ListedCheckout>,
  fileSystem: PlanFileSystem,
  words: PlanWords,
): PlaceFinder['plansAt'] {
  const isPlanAt = askedOnce(async (place) => {
    const at = place.indexOf('/');
    const top = checkouts.get(place.slice(0, at))?.top;
    if (top === undefined || !(isMarkdown(place) || isTurtle(place))) {
      return false;
    }
    const file = await readOneUnlinked(fileSystem, top, place.slice(at + 1));
    // A file that is there and cannot be read may hold a plan, and is not passed over in silence.
    return file.ok ? holdsPlan(file.value, words) : file.error.name !== 'missing-file';
  });
  const listed = [...checkouts].flatMap(([repository, { files }]) =>
    files.map((file) => keyed(repository, file)),
  );
  const unseen = unseenIn(checkouts, fileSystem);
  return async (place) => {
    if (isOfOldPlans(place)) {
      return [place];
    }
    const at = keyOf(place);
    const plans = new Set<string>();
    const inside = listed.filter(({ key }) => key.startsWith(at)).map(({ file }) => file);
    for (const file of new Set([place, ...inside])) {
      if (await isPlanAt(file)) {
        plans.add(file);
      }
    }
    const [repository = ''] = place.split('/');
    for (const { file, key } of await unseen(repository)) {
      if (key.startsWith(at) || at.startsWith(key)) {
        plans.add(file);
      }
    }
    return [...plans];
  };
}

/** The whole id of a commit. Anything else is no name that git is asked for. */
const COMMIT = /^[0-9a-f]{40}$/u;

/** Ask git whether it holds a place at a commit, in the checkout of its repository. */
function heldIn(
  checkouts: ReadonlyMap<string, ListedCheckout>,
  runGit: GitRunner,
): PlaceFinder['wasThere'] {
  return (place, commit) => {
    const at = place.indexOf('/');
    const top = checkouts.get(place.slice(0, at))?.top;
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
 * @param checkouts - each repository's checkout, with the files that git lists of it, by the repository's name
 * @param words - the words by which a file is known for a plan
 * @param runGit - git, which is asked for a place at a commit
 */
export function placesIn(
  checkouts: ReadonlyMap<string, ListedCheckout>,
  disk: PlanFileSystem,
  words: PlanWords,
  runGit: GitRunner,
): PlaceFinder {
  const fileSystem: PlanFileSystem = {
    readdir: askedOnce(async (folder) => disk.readdir(folder)),
    readFile: async (file) => disk.readFile(file),
  };
  return {
    repositories: [...checkouts.keys()],
    plansAt: plansIn(checkouts, fileSystem, words),
    wasThere: heldIn(checkouts, runGit),
    isThere: async (place) => {
      const [repository = '', ...rest] = place.split('/');
      const names = rest.filter((name) => name !== '');
      let folder = checkouts.get(repository)?.top;
      for (const [index, name] of names.entries()) {
        if (folder === undefined) {
          return false;
        }
        const entry = (await entriesOf(fileSystem, folder)).find((one) => one.name === name);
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
