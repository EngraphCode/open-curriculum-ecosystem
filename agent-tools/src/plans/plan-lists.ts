/**
 * What each repository of plans says of itself, in one file of data: which repositories its plans
 * are read with, which folders are left to another check, and which plans are not real.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import type { CouldNotRunError } from './command-result.js';
import { readOne, type PlanFileSystem } from './file-system.js';
import { REPOSITORY_NAME } from './read-roots.js';
import { readJson } from './read-json.js';

/** The folder in which a repository keeps its plans, in folders of their own. */
const HOME_OF_PLANS = '.agent/plans/';

/** Where the file is, from the top folder of the repository. */
export const LIST_PATH = `${HOME_OF_PLANS}repositories.json`;

const words = z.string().regex(/\p{L}/u, 'say it in words');
const folder = z
  .string()
  .regex(/^[^/]/u, 'give the folder from the top of the repository, with no `/` before it')
  .transform((given) => (given.endsWith('/') ? given : `${given}/`));

/** A file by its path from the top, which cannot lead out of the repository. */
const file = z
  .string()
  .regex(
    /^(?!\/)(?!(?:.*\/)?\.\.?\/).*[^/]$/u,
    'give the path of a file from the top of the repository, with no `/` before it and no `..` in it',
  );

const planLists = z.strictObject({
  read_with: z.array(z.string().regex(REPOSITORY_NAME, 'give the name of a repository')),
  left_to_another_check: z.array(z.strictObject({ folder, check: words })),
  not_real: z.array(z.strictObject({ folder, reason: words })),
  register_of_requests: file.optional(),
});

/** The lists of one repository. Each folder is a path from the top, and ends in `/`. */
export type PlanLists = z.output<typeof planLists>;

const FORM =
  'It holds `read_with`, the names of the repositories that the plans are read with, its own among them; `left_to_another_check`, each entry a `folder` and the `check` that reads it; and `not_real`, each entry a `folder` and the `reason` why its plans are not real. A list with nothing in it is `[]`. It may hold `register_of_requests`, the path of the file in which the requests stand that plans answer.';

/** Whether one of two folders is the other, or holds it. */
const overlap = (one: string, other: string): boolean =>
  one.startsWith(other) || other.startsWith(one);

/** Every folder that is not read, those of the first list before those of the second. */
export const foldersNotRead = (lists: PlanLists): readonly string[] =>
  [...lists.left_to_another_check, ...lists.not_real].map((entry) => entry.folder);

const twiceIn = (names: readonly string[]): string | undefined =>
  names.find((name, index) => names.indexOf(name) !== index);

/** Two entries of which one holds the other, so that a file would stand under both. */
function firstOverlap(folders: readonly string[]): readonly [string, string] | undefined {
  for (const [index, one] of folders.entries()) {
    const other = folders.slice(index + 1).find((later) => overlap(one, later));
    if (other !== undefined) {
      return [one, other];
    }
  }
  return undefined;
}

/** What is wrong with the names of the repositories. */
function whyBadNames(lists: PlanLists, repository: string): string | undefined {
  const twice = twiceIn(lists.read_with);
  if (twice !== undefined) {
    return `\`read_with\` names "${twice}" twice. Take one of them out.`;
  }
  return lists.read_with.includes(repository)
    ? undefined
    : `\`read_with\` does not name "${repository}", whose file it is. Add that name, or give \`--root\` the name that the file has.`;
}

/** What is wrong with the folders, whatever they hold. */
function whyBadFolders(lists: PlanLists, plansFolder: string): string | undefined {
  const real = lists.not_real.find(
    (entry) => overlap(entry.folder, HOME_OF_PLANS) || overlap(entry.folder, plansFolder),
  );
  if (real !== undefined) {
    return `\`not_real\` names ${real.folder}, which is a folder of plans, or holds one, or lies in one. Real plans could hide there. Take the entry out, and move what is not real to another folder.`;
  }
  const both = lists.left_to_another_check.find((entry) => overlap(entry.folder, plansFolder));
  if (both !== undefined) {
    return `\`left_to_another_check\` names ${both.folder}, and this check is asked to read ${plansFolder}. Take the entry out, or give \`--root\` another folder.`;
  }
  const pair = firstOverlap(foldersNotRead(lists));
  return pair === undefined
    ? undefined
    : `${pair[0]} and ${pair[1]} are two entries for the same files. Keep one of them.`;
}

/** Read the text of the lists, or say what is wrong with their form. */
export const readPlanLists = (label: string, text: string): Result<PlanLists, Error> =>
  readJson(label, text, planLists);

interface WhoseLists {
  readonly repository: string;
  /** The top folder of the checkout. */
  readonly checkout: string;
  /** The folder of plans that is read, from the top. It ends in `/`. */
  readonly plansFolder: string;
}

/** Say why the lists cannot be used, by the name of their repository and of their file. */
export const badLists = (repository: string, why: string): CouldNotRunError => ({
  name: 'bad-lists',
  message: `${repository}/${LIST_PATH}: ${why}`,
});

/** Read the lists of a repository, and refuse what could hide a plan. */
export async function listsOf(
  { repository, checkout, plansFolder }: WhoseLists,
  fileSystem: PlanFileSystem,
): Promise<Result<PlanLists, CouldNotRunError>> {
  const file = await readOne(fileSystem, checkout, LIST_PATH);
  if (!file.ok) {
    return file.error.name === 'missing-file'
      ? err({
          name: 'no-lists',
          message: `${path.join(checkout, LIST_PATH)} is not there. Write it. ${FORM}`,
          cause: file.error.cause,
        })
      : file;
  }
  const lists = readPlanLists(`${repository}/${LIST_PATH}`, file.value.text);
  if (!lists.ok) {
    return err({ name: 'bad-lists', message: `${lists.error.message}. ${FORM}` });
  }
  const why = whyBadNames(lists.value, repository) ?? whyBadFolders(lists.value, plansFolder);
  return why === undefined ? ok(lists.value) : err(badLists(repository, why));
}
