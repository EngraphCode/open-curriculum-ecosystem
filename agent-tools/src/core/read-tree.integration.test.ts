/** Proves what a folder is read as, over a small tree in memory, and what in it is refused. */

import { unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { ReadingFileSystem } from './read-files.js';
import { readTree } from './read-tree.js';
import { treeOf, withNoDrive } from './test-helpers/file-tree.js';

const read = async (fileSystem: ReadingFileSystem) =>
  readTree(
    fileSystem,
    '/repo/rules',
    (name) => name.endsWith('.ttl'),
    (name) => (name === 'passed-over' ? undefined : 'does not belong here.'),
  );

/** What is said of a tree that is refused, with no drive in it. */
async function refusalOf(fileSystem: ReadingFileSystem) {
  const { name, message } = unwrapErr(await read(fileSystem));
  return { name, message: withNoDrive(message) };
}

describe('the files under a folder', () => {
  it('are read at any depth, in the order of their names', async () => {
    const tree = treeOf({
      '/repo/rules/b.ttl': 'two',
      '/repo/rules/a/c.ttl': 'one',
      '/repo/rules/passed-over': 'nothing',
    });

    expect(await read(tree)).toStrictEqual({
      ok: true,
      value: [
        { path: 'a/c.ttl', text: 'one' },
        { path: 'b.ttl', text: 'two' },
      ],
    });
  });

  it('are refused where one does not belong there', async () => {
    expect(await refusalOf(treeOf({ '/repo/rules/in/a.txt': '' }))).toStrictEqual({
      name: 'stray-file',
      message: '/repo/rules/in/a.txt does not belong here.',
    });
  });

  it('are refused where one is a symbolic link', async () => {
    const { name, message } = await refusalOf(treeOf({}, ['/repo/rules/a.ttl']));

    expect(name).toBe('link');
    expect(message).toMatch(/^\/repo\/rules\/a\.ttl is a symbolic link/u);
  });

  it('are refused where the folder is not there', async () => {
    expect(await refusalOf(treeOf({ '/repo/other/a.ttl': '' }))).toStrictEqual({
      name: 'missing-file',
      message: '/repo/rules is not there.',
    });
  });

  it('are refused where the text of one would lose letters', async () => {
    const tree = treeOf({ '/repo/rules/a.ttl': '' });
    const inLatin1 = { ...tree, readFile: async () => new Uint8Array([0xe9]) };

    expect((await refusalOf(inLatin1)).name).toBe('not-utf-8');
  });
});
