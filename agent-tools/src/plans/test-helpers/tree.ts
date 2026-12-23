/** A file tree in memory, in the place of the computer's own. */

import { typeSafeKeys } from '@oaknational/type-helpers';

import type { FolderEntry, PlanFileSystem } from '../file-system.js';

function notThere(place: string): Error {
  return Object.assign(new Error(`no such file or directory, open '${place}'`), { code: 'ENOENT' });
}

/** A file system that holds these files and symbolic links, each by its whole path. */
export function treeOf(
  files: Readonly<Record<string, string>>,
  links: readonly string[] = [],
): PlanFileSystem {
  const paths = [...typeSafeKeys(files), ...links];
  return {
    readdir: async (folder) => {
      const inside = paths
        .filter((file) => file.startsWith(`${folder}/`))
        .map((file) => file.slice(folder.length + 1).split('/'));
      const entries = new Map<string, FolderEntry>(
        inside.map(([name = '', ...rest]) => [
          name,
          {
            name,
            isDirectory: rest.length > 0,
            isFile: rest.length === 0 && !links.includes(`${folder}/${name}`),
            isLink: links.includes(`${folder}/${name}`),
          },
        ]),
      );
      return entries.size === 0 ? Promise.reject(notThere(folder)) : [...entries.values()];
    },
    readFile: async (file) => files[file] ?? Promise.reject(notThere(file)),
  };
}
