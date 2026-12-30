/**
 * Symbolic links in a checkout: none is followed, so one that could lead to a plan is refused.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import type { FolderEntry, PlanFileSystem, ReadError } from './file-system.js';
import { isMarkdown } from './find-plans.js';
import { isTurtle } from './turtle-page.js';

/** What a folder holds, or nothing where it is none, or is gone. */
async function entriesOf(
  fileSystem: PlanFileSystem,
  folder: string,
): Promise<readonly FolderEntry[] | undefined> {
  try {
    return await fileSystem.readdir(folder);
  } catch {
    return undefined;
  }
}

/** The files of each folder, by the folder. */
function byFolder(files: readonly string[]): ReadonlyMap<string, readonly string[]> {
  const folders = new Map<string, string[]>();
  for (const file of files) {
    const folder = path.posix.dirname(file);
    folders.set(folder, [...(folders.get(folder) ?? []), path.posix.basename(file)]);
  }
  return folders;
}

/**
 * Refuse the first of these files that is a link to a folder, or that a plan could be read by.
 *
 * @param files - paths from the top of the checkout, as git gives them: to git a link is a file
 */
export async function refuseLinks(
  top: string,
  files: readonly string[],
  fileSystem: PlanFileSystem,
): Promise<Result<undefined, ReadError>> {
  for (const [folder, names] of byFolder(files)) {
    const entries = (await entriesOf(fileSystem, path.join(top, folder))) ?? [];
    const links = new Set(entries.filter(({ isLink }) => isLink).map(({ name }) => name));
    for (const name of names.filter((one) => links.has(one))) {
      const link = path.join(top, folder, name);
      const mayBePlan = isMarkdown(name) || isTurtle(name);
      if (mayBePlan || (await entriesOf(fileSystem, link)) !== undefined) {
        return err({
          name: 'link',
          message: `${link} is a symbolic link, and none is followed, so a plan behind it would not be seen. Put the file or the folder itself there, or take the link out.`,
        });
      }
    }
  }
  return ok(undefined);
}
