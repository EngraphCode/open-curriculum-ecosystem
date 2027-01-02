/** Proves, over git and a disk in memory, which main is compared while a merge, or a change that git may hide, waits in a checkout. */

import { ok, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { commitOfMain } from './main-commit.js';
import { gitOver, type GitTree } from './test-helpers/git.js';
import { treeOf } from './test-helpers/tree.js';

type Says = NonNullable<GitTree['says']>;

/** Find the commit of main for `/alpha`, where git says this and the disk holds what git wrote. */
const find = (says: Says, disk = treeOf({})): ReturnType<typeof commitOfMain> => {
  const runGit = gitOver({ tops: ['/alpha/'], files: {}, says });
  return commitOfMain({ top: '/alpha', against: 'origin/main', runGit }, disk);
};

describe('the main that a branch is compared with', () => {
  it.each([
    ['one branch', 'merged\n'],
    ['two branches, with main as the first', 'merged\nother\n'],
    ['two branches, with main as the second', 'other\nmerged\n'],
  ])('is, while a merge of %s waits, the one that it brings', async (_, merging) => {
    const disk = treeOf({ '/alpha/.git/MERGE_HEAD': merging });

    expect(await find({ merged: ok('tip\n') }, disk)).toStrictEqual(
      ok({ commit: 'tip', stood: 'where-left' }),
    );
  });

  it('is the one that it left where no merge waits', async () => {
    expect(await find({ merged: ok('tip\n') })).toStrictEqual(
      ok({ commit: 'base', stood: 'where-left' }),
    );
  });

  it('is not told where the disk does not give which merges wait, and what to do is', async () => {
    const locked = {
      ...treeOf({}),
      readFile: async () => {
        throw Object.assign(new Error('not permitted'), { code: 'EACCES' });
      },
    };

    const { name, message } = unwrapErr(await find({}, locked));

    expect(name).toBe('main-not-read');
    expect(message).toMatch(
      /\.git\/MERGE_HEAD could not be read \(EACCES\)\. .*which main.*may read the file/u,
    );
  });
});

describe('the main that main itself is compared with', () => {
  /** What git says where main is checked out, with nothing changed that it tells of. */
  const ON_MAIN: Says = {
    'merge-base': ok('head\n'),
    'for-each-ref': ok('head refs/heads/main\nhead refs/remotes/origin/main\n'),
    HEAD: ok('refs/heads/main\n'),
  };

  it.each([
    ['as unchanged', 'h'],
    ['as absent', 'S'],
    ['as both', 's'],
  ])(
    'is not told where git was told to take a file %s, and how to undo that is',
    async (_, letter) => {
      const listed = ok(`H a-file\0${letter} b file\0`);

      const { name, message } = unwrapErr(await find({ ...ON_MAIN, '-v': listed }));

      expect(name).toBe('hidden-from-git');
      expect(message).toMatch(
        /nothing of b file in \/alpha, .*`git update-index --no-assume-unchanged "b file"`.*`--no-skip-worktree`.*`git sparse-checkout disable`/u,
      );
    },
  );

  it('is its last commit where git tells of a change, also beside a file that it was told to hide', async () => {
    const changed = { '--name-only': ok('a-file\n'), '-v': ok('H a-file\0h b-file\0') };

    expect(await find({ ...ON_MAIN, ...changed })).toStrictEqual(
      ok({ commit: 'head', stood: 'checked-out' }),
    );
  });

  it('is the one before its last merge where no file is hidden, whatever the files are called', async () => {
    const listed = ok('H S file\0H h file\0');

    expect(await find({ ...ON_MAIN, '-v': listed })).toStrictEqual(
      ok({ commit: 'first', stood: 'before-merge' }),
    );
  });
});
