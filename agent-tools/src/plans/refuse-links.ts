/**
 * Symbolic links in a checkout: none is followed, so one that could lead to a plan is an error.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { ok, type Result } from '@oaknational/result';

import { withSlashes } from '../core/path-separators.js';
import { entriesIn, type FolderEntry, type PlanFileSystem, type ReadError } from './file-system.js';
import { isMarkdown } from './find-plans.js';
import { isTurtle } from './turtle-page.js';
import { asUnread, type Unread } from './unread.js';

/** What a folder holds, or nothing where it is none, or is gone. One that cannot be read is an error, since a link could be in it. */
async function entriesOf(
  fileSystem: PlanFileSystem,
  folder: string,
): Promise<Result<readonly FolderEntry[] | undefined, ReadError>> {
  const entries = await entriesIn(fileSystem, folder);
  return !entries.ok && entries.error.name === 'missing-file' ? ok(undefined) : entries;
}

/** What is wrong with a link to a folder, or with one that a plan could be read by. */
async function faultOfLink(
  fileSystem: PlanFileSystem,
  link: string,
): Promise<ReadError | undefined> {
  const behind = await entriesOf(fileSystem, link);
  if (!behind.ok) {
    return behind.error;
  }
  return isMarkdown(link) || isTurtle(link) || behind.value !== undefined
    ? {
        name: 'link',
        message: `${withSlashes(link)} is a symbolic link, and none is followed, so a plan behind it would not be seen. Put the file or the folder itself there, or take the link out.`,
      }
    : undefined;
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
 * Each of these files that is a link to a folder, or that a plan could be read by, with why it is not
 * read. So is each folder that cannot be listed, since a link could be in it.
 *
 * @param files - paths from the top of the checkout, as git gives them: to git a link is a file
 */
export async function linksNotRead(
  top: string,
  files: readonly string[],
  fileSystem: PlanFileSystem,
): Promise<readonly Unread[]> {
  const unread: Unread[] = [];
  for (const [folder, names] of byFolder(files)) {
    const entries = await entriesOf(fileSystem, path.join(top, folder));
    if (!entries.ok) {
      unread.push(asUnread(folder, entries.error));
      continue;
    }
    const links = new Set(
      (entries.value ?? []).filter(({ isLink }) => isLink).map(({ name }) => name),
    );
    for (const name of names.filter((one) => links.has(one))) {
      const fault = await faultOfLink(fileSystem, path.join(top, folder, name));
      if (fault !== undefined) {
        unread.push(asUnread(path.posix.join(folder, name), fault));
      }
    }
  }
  return unread;
}
