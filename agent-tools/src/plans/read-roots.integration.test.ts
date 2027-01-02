/** Proves, from source and over a tree in memory, which files are read and under which names. */

import { describe, expect, it } from 'vitest';

import type { PlanFileSystem } from './file-system.js';
import { pageTermsOf } from './page-terms.js';
import { readRoots as readRootsWith, type Root } from './read-roots.js';
import { treeOf, withNoDrive, withSlashes } from './test-helpers/tree.js';

/** A file system in which the folder that is asked for is a file. */
const fileAsFolder: PlanFileSystem = {
  ...treeOf({}),
  readdir: async () => {
    throw Object.assign(new Error('not a directory'), { code: 'ENOTDIR' });
  },
};

/** No file here is Turtle, so nothing asks for a word. */
const NO_TERMS = pageTermsOf([], '{}');
const readRoots = async (roots: readonly Root[], fileSystem: PlanFileSystem) =>
  readRootsWith(roots, fileSystem, NO_TERMS);

/** What of two files and a folder the disk gives, where it does not give one of these places. */
const readWithout = async (closed: string) => {
  const tree = treeOf({ '/one/a.md': 'A', '/one/b.md': 'B', '/one/work/c.md': 'C' });
  const open = async (place: string): Promise<void> => {
    if (withSlashes(place) === closed) {
      throw Object.assign(new Error('denied'), { code: 'EACCES' });
    }
  };
  return readRoots([{ repository: 'alpha', folder: '/one' }], {
    readdir: async (folder) => open(folder).then(async () => tree.readdir(folder)),
    readFile: async (file) => open(file).then(async () => tree.readFile(file)),
  });
};

describe('readRoots', () => {
  it('reads each plan at any depth, under its root and by its path from it', async () => {
    const tree = treeOf({
      '/one/work/b.md': 'B',
      '/one/a.md': 'A',
      '/one/c.MD': 'C',
      '/one/README.md': 'Words',
      '/one/work/README.md': 'More words',
      '/one/work/d.mdx': 'D',
      '/one/.DS_Store': 'left by macOS',
      '/one/work/.DS_Store': 'left by macOS',
      '/two/a.md': 'another A',
    });
    const roots = [
      { repository: 'alpha', folder: '/one' },
      { repository: 'beta', folder: '/two' },
    ];

    expect(await readRoots(roots, tree)).toStrictEqual({
      ok: true,
      value: {
        goals: [],
        repositories: ['alpha', 'beta'],
        plans: [
          { repository: 'alpha', path: 'README.md', text: 'Words' },
          { repository: 'alpha', path: 'a.md', text: 'A' },
          { repository: 'alpha', path: 'c.MD', text: 'C' },
          { repository: 'alpha', path: 'work/README.md', text: 'More words' },
          { repository: 'alpha', path: 'work/b.md', text: 'B' },
          { repository: 'alpha', path: 'work/d.mdx', text: 'D' },
          { repository: 'beta', path: 'a.md', text: 'another A' },
        ],
        unread: [],
      },
    });
  });

  it('reads a root that is given as Windows spells it', async () => {
    const roots = [{ repository: 'alpha', folder: String.raw`C:\one` }];

    expect(await readRoots(roots, treeOf({ '/one/work/b.md': 'B' }))).toMatchObject({
      ok: true,
      value: { plans: [{ repository: 'alpha', path: 'work/b.md', text: 'B' }] },
    });
  });

  it.each(['/one/linked.md', '/one/work/linked', '/one/README.md'])(
    'gives the link %s as one that is not read, and reads the others',
    async (link) => {
      const tree = treeOf({ '/one/a.md': 'A', '/one/work/b.md': 'B' }, [link]);

      const result = await readRoots([{ repository: 'alpha', folder: '/one' }], tree);

      expect(result).toMatchObject({
        ok: true,
        value: {
          plans: [{ path: 'a.md' }, { path: 'work/b.md' }],
          unread: [
            { repository: 'alpha', path: link.slice('/one/'.length), error: { name: 'link' } },
          ],
        },
      });
    },
  );

  it.each([
    '/one/plan.txt',
    '/one/work/plan.rst',
    '/one/work/plan',
    '/one/README.txt',
    '/one/repositories.json',
    '/one/work/deep/repositories.json',
  ])(
    'gives %s, which may be a plan under another ending, as one that is not read',
    async (stray) => {
      const tree = treeOf({ '/one/a.md': 'A', '/one/work/b.md': 'B', [stray]: 'C' });

      const result = await readRoots([{ repository: 'alpha', folder: '/one' }], tree);

      expect(result).toMatchObject({
        ok: true,
        value: {
          plans: [{ path: 'a.md' }, { path: 'work/b.md' }],
          unread: [{ path: stray.slice('/one/'.length), error: { name: 'stray-file' } }],
        },
      });
      const said = result.ok ? result.value.unread.map(({ error }) => error.message) : [];
      expect(said.map(withNoDrive).join('')).toContain(`${stray} is no plan`);
    },
  );

  it('does not read what is neither a file nor a folder, whatever its name', async () => {
    const withPipe: PlanFileSystem = {
      ...treeOf({}),
      readdir: async () => [{ name: 'a.md', isDirectory: false, isFile: false, isLink: false }],
    };

    expect(await readRoots([{ repository: 'alpha', folder: '/one' }], withPipe)).toMatchObject({
      ok: true,
      value: { plans: [], unread: [{ path: 'a.md', error: { name: 'stray-file' } }] },
    });
  });

  it('names a root whose folder is not there, and says what to give', async () => {
    const result = await readRoots([{ repository: 'alpha', folder: '/gone' }], treeOf({}));

    expect(result).toMatchObject({ ok: false, error: { name: 'missing-root' } });
    expect(!result.ok && result.error.message).toBe(
      'The root "alpha": /gone is not there. Give the folder that holds its plans.',
    );
  });

  it('says of a root that is a file that it is no folder, and not that it is not there', async () => {
    const result = await readRoots([{ repository: 'alpha', folder: '/one/a.md' }], fileAsFolder);

    expect(result).toMatchObject({ ok: false, error: { name: 'missing-root' } });
    expect(!result.ok && result.error.message).toBe(
      'The root "alpha": /one/a.md is not a folder. Give the folder that holds its plans.',
    );
  });

  it('says what to do about two roots with one name', async () => {
    const roots = ['/one', '/two'].map((folder) => ({ repository: 'alpha', folder }));

    const result = await readRoots(roots, treeOf({}));

    expect(!result.ok && result.error.message).toBe(
      '"alpha" names two roots. Give each root a name of its own.',
    );
  });

  it.each([
    ['a file', '/one/a.md', ['b.md', 'work/c.md']],
    ['a folder in a root', '/one/work', ['a.md', 'b.md']],
  ])('gives %s that the disk does not give as one that is not read', async (_, closed, read) => {
    expect(await readWithout(closed)).toMatchObject({
      ok: true,
      value: {
        plans: read.map((path) => ({ path })),
        unread: [{ path: closed.slice('/one/'.length), error: { name: 'unreadable' } }],
      },
    });
  });

  it('reads nothing where the disk does not give the root', async () => {
    expect(await readWithout('/one')).toMatchObject({ ok: false, error: { name: 'unreadable' } });
  });

  it('gives what is not saved as UTF-8 with what of its text is whole, for the ids in it', async () => {
    const tree = treeOf({ '/one/a.md': 'A', '/one/b.md': '' });
    const readFile: PlanFileSystem['readFile'] = async (file) =>
      withSlashes(file) === '/one/b.md'
        ? Uint8Array.from([0xff, 0xfe, 0x69, 0, 0x64, 0])
        : tree.readFile(file);

    const result = await readRoots([{ repository: 'alpha', folder: '/one' }], {
      ...tree,
      readFile,
    });

    expect(result).toMatchObject({
      ok: true,
      value: {
        plans: [{ path: 'a.md' }],
        unread: [{ path: 'b.md', error: { name: 'not-utf-8' } }],
      },
    });
    expect(result.ok ? result.value.unread.map(({ text }) => text) : []).toStrictEqual([
      expect.stringMatching(/id$/u),
    ]);
  });

  it.each([
    ['has a space', ['al pha']],
    ['is a way out of the address', ['..']],
    ['holds a slash', ['alpha/beta']],
    ['is empty', ['']],
    ['is given twice', ['alpha', 'alpha']],
  ])('refuses a name that %s before it reads anything', async (_, names) => {
    const unreadable: PlanFileSystem = {
      readdir: async () => {
        throw new Error('it was read');
      },
      readFile: async () => {
        throw new Error('it was read');
      },
    };
    const roots = names.map((repository) => ({ repository, folder: '/one' }));

    expect(await readRoots(roots, unreadable)).toMatchObject({
      ok: false,
      error: { name: 'bad-root-name' },
    });
  });
});
