/** Proves, from source and over a tree in memory, which files are read and under which names. */

import { describe, expect, it } from 'vitest';

import type { PlanFileSystem } from './file-system.js';
import { pageTermsOf } from './page-terms.js';
import { readRoots as readRootsWith, type Root } from './read-roots.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';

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

describe('readRoots', () => {
  it('reads each plan at any depth, under its root and by its path from it', async () => {
    const tree = treeOf({
      '/one/work/b.md': 'B',
      '/one/a.md': 'A',
      '/one/c.MD': 'C',
      '/one/README.md': 'not a plan',
      '/one/work/README.md': 'not a plan',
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
          { repository: 'alpha', path: 'a.md', text: 'A' },
          { repository: 'alpha', path: 'c.MD', text: 'C' },
          { repository: 'alpha', path: 'work/b.md', text: 'B' },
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
    'refuses the link %s by its path, and does not pass over it',
    async (link) => {
      const tree = treeOf({ '/one/a.md': 'A', '/one/work/b.md': 'B' }, [link]);

      const result = await readRoots([{ repository: 'alpha', folder: '/one' }], tree);

      expect(result).toMatchObject({ ok: false, error: { name: 'link' } });
      expect(!result.ok && withSlashes(result.error.message)).toContain(link);
    },
  );

  it.each(['/one/plan.txt', '/one/work/plan.mdx', '/one/work/plan', '/one/README.txt'])(
    'refuses %s, which may be a plan under another ending',
    async (stray) => {
      const tree = treeOf({ '/one/a.md': 'A', '/one/work/b.md': 'B', [stray]: 'C' });

      const result = await readRoots([{ repository: 'alpha', folder: '/one' }], tree);

      expect(result).toMatchObject({ ok: false, error: { name: 'stray-file' } });
      expect(!result.ok && withSlashes(result.error.message)).toContain(`${stray} is no plan`);
    },
  );

  it('refuses what is neither a file nor a folder, whatever its name', async () => {
    const withPipe: PlanFileSystem = {
      ...treeOf({}),
      readdir: async () => [{ name: 'a.md', isDirectory: false, isFile: false, isLink: false }],
    };

    const result = await readRoots([{ repository: 'alpha', folder: '/one' }], withPipe);

    expect(result).toMatchObject({ ok: false, error: { name: 'stray-file' } });
    expect(!result.ok && withSlashes(result.error.message)).toContain('/one/a.md');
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

  it('tells a file that cannot be opened from one that is not there', async () => {
    const denied: PlanFileSystem = {
      ...treeOf({ '/one/a.md': 'A' }),
      readFile: async () => {
        throw Object.assign(new Error('denied'), { code: 'EACCES' });
      },
    };

    const result = await readRoots([{ repository: 'alpha', folder: '/one' }], denied);

    expect(result).toMatchObject({ ok: false, error: { name: 'unreadable' } });
    expect(!result.ok && withSlashes(result.error.message)).toContain('/one/a.md');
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
