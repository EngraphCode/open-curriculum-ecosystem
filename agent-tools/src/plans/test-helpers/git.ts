/** Git over a tree in memory: which checkout holds a folder, which files it has, and what main held. */

import { err, ok } from '@oaknational/result';
import { typeSafeKeys } from '@oaknational/type-helpers';

import type { GitRunner } from '../../coordination/git.js';
import { withSlashes } from './tree.js';

type Tree = Readonly<Record<string, string>>;

export interface GitTree {
  /** The top folder of each checkout, each ended by `/`. */
  readonly tops: readonly string[];
  /** Every file that is there now, by its whole path, and every link. */
  readonly files: Tree;
  /** The files on the main branch, by their paths from the top of their checkout. */
  readonly onMain?: Tree;
}

/** What git prints of a place: the top of its checkout and the way there from the top, or a commit. */
const whereIs = (asked: readonly string[], top: string, folder: string): string =>
  asked.includes('--show-toplevel')
    ? `${top.replace(/(?<=.)\/$/u, '')}\n${folder.slice(top.length)}\n`
    : 'abc\n';

/** Git over such a tree. No plan had an id before. */
export function gitOver({ tops, files, onMain = {} }: GitTree): GitRunner {
  const listed = (top: string): string =>
    typeSafeKeys(files)
      .filter((file) => file.startsWith(top))
      .map((file) => `${file.slice(top.length)}\0`)
      .join('');
  return ([verb, ...asked], cwd) => {
    const folder = `${withSlashes(cwd)}/`.replace('//', '/');
    const top = tops.toSorted((a, b) => b.length - a.length).find((one) => folder.startsWith(one));
    if (top === undefined) {
      return err(new Error('not a git repository'));
    }
    const shown = onMain[(asked[0] ?? '').split(':')[1] ?? ''];
    switch (verb) {
      case 'rev-parse':
        return ok(whereIs(asked, top, folder));
      case 'ls-files':
        return ok(listed(top));
      case 'show':
        return shown === undefined ? err(new Error('no such path')) : ok(shown);
      default:
        return ok('');
    }
  };
}
