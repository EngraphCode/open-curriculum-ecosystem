/** Proves, over git in memory, what is said of a file that main has wrong, by where the main stands that is compared. */

import { ok, unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { commitOfMain } from './main-commit.js';
import { sayUnread } from './main-unread.js';
import { gitOver, type GitTree } from './test-helpers/git.js';
import { treeOf } from './test-helpers/tree.js';

/** What git says where the branch main is checked out, and stands where origin/main does. */
const ON_MAIN: NonNullable<GitTree['says']> = {
  'merge-base': ok('head\n'),
  'for-each-ref': ok('head refs/heads/main\nhead refs/remotes/origin/main\n'),
  HEAD: ok('refs/heads/main\n'),
};

describe('a file of main that cannot be read', () => {
  it.each<[string, NonNullable<GitTree['says']>, string, string]>([
    [
      'a branch',
      {},
      'Main, where this checkout left it, has',
      'If main has been mended since, merge it in here.',
    ],
    [
      'a local main that is ahead of origin/main',
      { ...ON_MAIN, 'merge-base': ok('base\n') },
      'Main, where this checkout left it, has',
      'If main has been mended since, merge it in here.',
    ],
    [
      'main itself',
      ON_MAIN,
      'Main, before its last merge, has',
      'The error ends with the next merge after main is mended.',
    ],
    [
      'main itself, with a change in no commit',
      { ...ON_MAIN, '--name-only': ok('a-file\n') },
      'Main, at the commit that is checked out, has',
      'The error ends once a commit of main that has it mended is checked out.',
    ],
  ])(
    'is told on %s by the main that is compared, and by what ends the error',
    async (_, says, main, ends) => {
      const runGit = gitOver({ tops: ['/alpha/'], files: {}, says });
      const compared = { top: '/alpha', against: 'origin/main', runGit };
      const { stood } = unwrap(await commitOfMain(compared, treeOf({})));

      expect(sayUnread('docs/a.md', stood, false)).toBe(
        `${main} this file so that it cannot be read, so nobody can compare it with what it was. Move it, with the text that main has, to \`records/non-compliant-plans/\`, leave no other new copy of it, and stage it. ${ends}`,
      );
      expect(sayUnread('docs/a.ttl', stood, false)).toBe(
        `${main} this file so that it cannot be read, so nobody can compare it with what it was. ${ends}`,
      );
      expect(sayUnread('docs/a.ttl', stood, true)).toBe(
        `${main} the file "docs/a.ttl" so that it cannot be read, and here it is gone. Put it back. It stays an error, also once it is mended here. ${ends}`,
      );
    },
  );
});
