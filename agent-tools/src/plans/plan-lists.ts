/**
 * What each repository of plans says of itself, in one file of data: which repositories its plans
 * are read with, and where its requests stand. No repository can name a folder that is not read.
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

/** A file by its path from the top, which cannot lead out of the repository. */
const file = z
  .string()
  .regex(
    /^(?!\/)(?!(?:.*\/)?\.\.?\/).*[^/]$/u,
    'give the path of a file from the top of the repository, with no `/` before it and no `..` in it',
  );

const planLists = z.strictObject({
  read_with: z.array(z.string().regex(REPOSITORY_NAME, 'give the name of a repository')),
  register_of_requests: file.optional(),
});

/** The lists of one repository. */
export type PlanLists = z.output<typeof planLists>;

const FORM =
  'It holds `read_with`, the names of the repositories that the plans are read with, its own among them. It may hold `register_of_requests`, the path of the file in which the requests stand that plans answer.';

/** The one folder of plans that is passed over, in every repository: old plans, which are to be deleted. */
export const PASSED_OVER = 'records/non-compliant-plans/';

/** Where the framework keeps the invented plans of its cases and its templates, which are no plans of anybody. */
const NO_PLANS = [
  '.agent/ontologies/planning/cases/',
  '.agent/skills/planning/plan/assets/',
  '.agents/skills/oak-plan/assets/',
  '.claude/skills/oak-plan/assets/',
] as const;

/** Every folder that is not read, by its path from the top. */
export const FOLDERS_NOT_READ: readonly string[] = [PASSED_OVER, ...NO_PLANS];

/** Whether a file, by its path from the top, lies in a folder that is not read. */
export const isNotRead = (file: string): boolean =>
  FOLDERS_NOT_READ.some((folder) => file.startsWith(folder));

const twiceIn = (names: readonly string[]): string | undefined =>
  names.find((name, index) => names.indexOf(name) !== index);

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

/** What the lists of main say, whatever else they said there. */
const listsOnMain = z.object(planLists.shape);

/** Read the lists as main had them, or say what is wrong with their form. */
export const readListsOnMain = (label: string, text: string): Result<PlanLists, Error> =>
  readJson(label, text, listsOnMain);

/** Read the text of the lists, or say what is wrong with their form. */
const readPlanLists = (label: string, text: string): Result<PlanLists, Error> =>
  readJson(label, text, planLists);

interface WhoseLists {
  readonly repository: string;
  /** The top folder of the checkout. */
  readonly checkout: string;
}

/** Say why the lists cannot be used, by the name of their repository and of their file. */
const badLists = (repository: string, why: string): CouldNotRunError => ({
  name: 'bad-lists',
  message: `${repository}/${LIST_PATH}: ${why}`,
});

/** Read the lists of a repository, and refuse what could hide a plan. */
export async function listsOf(
  { repository, checkout }: WhoseLists,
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
  const why = whyBadNames(lists.value, repository);
  return why === undefined ? ok(lists.value) : err(badLists(repository, why));
}
