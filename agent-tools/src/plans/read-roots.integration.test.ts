/** Proves, from source and over a tree in memory, which files are read and under which names. */

import { describe, expect, it } from 'vitest';

import type { PlanFileSystem } from './file-system.js';
import { readRoots } from './read-roots.js';
import { treeOf } from './test-helpers/tree.js';

describe('readRoots', () => {
  it('reads each plan at any depth, under its root and by its path from it', async () => {
    const tree = treeOf({
      '/one/work/b.md': 'B',
      '/one/a.md': 'A',
      '/one/README.md': 'not a plan',
      '/one/work/README.md': 'not a plan',
      '/one/notes.txt': 'not a plan',
      '/two/a.md': 'another A',
    });
    const roots = [
      { repository: 'alpha', folder: '/one' },
      { repository: 'beta', folder: '/two' },
    ];

    expect(await readRoots(roots, tree)).toStrictEqual({
      ok: true,
      value: {
        repositories: ['alpha', 'beta'],
        plans: [
          { repository: 'alpha', path: 'a.md', text: 'A' },
          { repository: 'alpha', path: 'work/b.md', text: 'B' },
          { repository: 'beta', path: 'a.md', text: 'another A' },
        ],
      },
    });
  });

  it('names a root whose folder is not there', async () => {
    const result = await readRoots([{ repository: 'alpha', folder: '/gone' }], treeOf({}));

    expect(result).toMatchObject({ ok: false, error: { name: 'missing-root' } });
    expect(!result.ok && result.error.message).toContain('alpha');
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
    expect(!result.ok && result.error.message).toContain('/one/a.md');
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
