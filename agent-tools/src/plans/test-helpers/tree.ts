/**
 * A file tree in memory, in the place of the computer's own.
 *
 * The code joins paths as the computer does that runs it, so on Windows it asks
 * for `C:\repo\a.md` where a test says `/repo/a.md`. A test writes every path with
 * `/`: the tree takes either spelling, and {@link withSlashes} gives a message back
 * in the one that the test can name.
 */

import { typeSafeKeys } from '@oaknational/type-helpers';

import type { FolderEntry, PlanFileSystem } from '../file-system.js';
import type { PlanWriter } from '../write-file.js';

/** Paths as a test writes them, in a path or in a message: with `/`, and with no drive. */
export function withSlashes(text: string): string {
  return text.replaceAll(/\b[A-Za-z]:(?=\\)/gu, '').replaceAll('\\', '/');
}

function notThere(place: string): Error {
  return Object.assign(new Error(`no such file or directory, open '${place}'`), { code: 'ENOENT' });
}

/** A tree to read. It refuses to make a file, so a test that makes one says where it is kept. */
type Tree = PlanFileSystem & Pick<PlanWriter, 'createFile'>;

/** A file system that holds these files and symbolic links, each by its whole path. */
export function treeOf(
  files: Readonly<Record<string, string>>,
  links: readonly string[] = [],
): Tree {
  const paths = [...typeSafeKeys(files), ...links];
  return {
    readdir: async (asked) => {
      const folder = withSlashes(asked);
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
      return entries.size === 0 ? Promise.reject(notThere(asked)) : [...entries.values()];
    },
    readFile: async (asked) => {
      const text = files[withSlashes(asked)];
      return text === undefined ? Promise.reject(notThere(asked)) : new TextEncoder().encode(text);
    },
    createFile: async (asked) => {
      throw new Error(`this tree is only read, and '${asked}' was to be made`);
    },
  };
}
