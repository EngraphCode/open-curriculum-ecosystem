/**
 * The project's own repositories on this computer: those that it writes to, as its list says.
 *
 * @remarks
 * The settings say where the records are cloned and where the list stands in them. The list gives each
 * clone's place from the project's folder, the clone of the records included, which tells where that
 * folder is.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import { branchesElsewhere } from './elsewhere.js';
import type { CheckSettings } from './settings.js';

const listSchema = z.object({
  repositories: z.array(
    z.object({
      full_name: z.string().regex(/^[\w.-]+\/[\w.-]+$/u),
      access: z.string(),
      workspace_folder: z.string(),
      clone_path: z.string().optional(),
    }),
  ),
});

/** One entry of the list. */
type ListedRepository = z.infer<typeof listSchema>['repositories'][number];

/** One repository that the project writes to, and its clone. */
export interface ProjectClone {
  /** Its name on GitHub, `owner/name`. */
  readonly fullName: string;
  /** The whole path of its clone. */
  readonly folder: string;
  /** Its branches whose work the owner directs in another session, which a check leaves out. */
  readonly elsewhere: ReadonlySet<string>;
}

/** The project as this computer holds it. */
export interface Project {
  /** The whole path of the repository that holds the project's records. */
  readonly records: string;
  /** The clones of the repositories that the project writes to. */
  readonly clones: readonly ProjectClone[];
}

/** The reads that finding the project takes. */
export interface ProjectReads {
  /** A file's text, or `undefined` where it cannot be read. */
  readonly readText: (path: string) => string | undefined;
  /** The names in a folder; none where it cannot be read. */
  readonly list: (folder: string) => readonly string[];
}

/**
 * Find the project that the settings describe.
 *
 * @param settings - Where its records are, and what is left out.
 * @param reads - The reads of the file system.
 * @returns The project, or in plain words what is wrong with the settings or the list.
 */
export function findProject(
  { records, repositories, leaveOut, elsewhere }: CheckSettings,
  reads: ProjectReads,
): Result<Project, string> {
  const text = reads.readText(posix.join(records, repositories));
  if (text === undefined) {
    return err("the list of the project's repositories cannot be read where the settings say");
  }
  const list = listSchema.safeParse(parseJsonLine(text));
  if (!list.success) {
    return err("the list of the project's repositories does not have the form that is expected");
  }
  const listed = list.data.repositories;
  const known = new Set(listed.map((entry) => entry.full_name));
  if (leaveOut.some((name) => !known.has(name))) {
    return err("the settings leave out a repository that is not in the project's list");
  }
  if (elsewhere.some(({ repository }) => !known.has(repository))) {
    return err(
      "the settings name work directed elsewhere in a repository that is not in the project's list",
    );
  }
  const root = projectFolder(records, listed);
  if (root === undefined) {
    return err("the project's list does not hold the clone of the records that the settings name");
  }
  const clones = listed
    .filter((entry) => entry.access === 'write' && !leaveOut.includes(entry.full_name))
    .map((entry) => ({
      fullName: entry.full_name,
      folder: posix.join(root, placeOf(entry)),
      elsewhere: branchesElsewhere(elsewhere, entry.full_name),
    }))
    .filter((clone) => reads.list(clone.folder).includes('.git'));
  return clones.length === 0
    ? err('none of the repositories that the project writes to is cloned here')
    : ok({ records, clones });
}

/** Where an entry's clone stands, from the project's folder. */
function placeOf(entry: ListedRepository): string {
  return entry.clone_path ?? posix.join(entry.workspace_folder, posix.basename(entry.full_name));
}

/** The project's folder: what is left of the path of the records without their place in the list. */
function projectFolder(records: string, listed: readonly ListedRepository[]): string | undefined {
  const place = listed.map((entry) => `/${placeOf(entry)}`).find((end) => records.endsWith(end));
  return place === undefined ? undefined : records.slice(0, -place.length) || '/';
}
