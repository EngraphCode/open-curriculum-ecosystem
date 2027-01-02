/** Git over a tree in memory: which checkout holds a folder, which files it has, and what main held. */

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries, typeSafeKeys, typeSafeValues } from '@oaknational/type-helpers';

import type { GitRunner } from '../../coordination/git.js';
import { withSlashes } from './tree.js';

type Tree = Readonly<Record<string, string>>;

export interface GitTree {
  /** The top folder of each checkout, each ended by `/`. */
  readonly tops: readonly string[];
  /** Every file that is there now, by its whole path, and every link. */
  readonly files: Tree;
  /** Those of them that git has not been told of. */
  readonly untracked?: readonly string[];
  /** The files on the main branch, by their paths from the top of their checkout. */
  readonly onMain?: Tree;
  /** Where files of main are now, by their paths there. */
  readonly moved?: Tree;
  /**
   * Where each commit since main moved files, by their paths before it, the first commit first, with nothing for one
   * that it took out. Git then says of a file that was edited since that it is gone, and of its new place that it is new.
   */
  readonly steps?: readonly Tree[];
  /** What git says in place of that, by the first of its words that is a key here. */
  readonly says?: Readonly<Partial<Record<string, Result<string, Error>>>>;
}

/** Git that ended with this number. */
export const endedWith = (status: number): Result<never, Error> =>
  err(Object.assign(new Error('git'), { status }));

/**
 * What git says of a checkout with a branch of its own and its whole history. The commits are main's last
 * (`tip`), the one checked out (`head`), and the one where they part (`base`).
 */
const OF_A_BRANCH = {
  '--is-shallow-repository': ok('false\n'),
  HEAD: ok('refs/heads/work\n'),
  'HEAD^{commit}': ok('head\n'),
  /** Where git writes which merges wait to be committed. None does while that file is not there. */
  MERGE_HEAD: ok('/alpha/.git/MERGE_HEAD\n'),
  'merge-base': ok('base\n'),
  'rev-list': ok('head first second\n'),
  /** Where each branch stands. */
  'for-each-ref': ok('head refs/heads/work\ntip refs/remotes/origin/main\n'),
  remote: ok('origin\n'),
} as const;

/** What git prints with a null after each entry. */
const print = (entries: readonly string[]): Result<string, Error> =>
  ok(entries.map((entry) => `${entry}\0`).join(''));

/** The name of what a file held. */
const idOf = (file: string): string => `held-${file.replaceAll(' ', '-')}`;

/** What git prints of a file of main that is another today: moved, changed in its place, or gone. */
function changeOf(file: string, isThere: boolean, now: string | undefined): string {
  if (now !== undefined) {
    return `R095\0${file}\0${now}`;
  }
  return isThere ? `M\0${file}` : `D\0${file}`;
}

/** What git prints of the files of today that main did not have, and to which it says that none was moved. */
const newIn = (
  { files, untracked = [], onMain = {}, moved = {} }: GitTree,
  top: string,
): string[] =>
  typeSafeKeys(files)
    .filter((file) => file.startsWith(top) && !untracked.includes(file))
    .map((file) => file.slice(top.length))
    .filter((file) => onMain[file] === undefined && !typeSafeValues(moved).includes(file));

/** What git prints of a file that one commit moved or took out. */
const stepOf = ([file, now]: readonly [string, string]): string =>
  now === '' ? `D\0${file}` : `R100\0${file}\0${now}`;

/** Whether a file is among those that are asked for after `--`, each asked for by its ending. */
const isAskedFor = (file: string, flags: readonly string[]): boolean =>
  flags
    .slice(flags.indexOf('--') + 1)
    .some((spec) => file.toLowerCase().endsWith(spec.slice(spec.lastIndexOf('*') + 1)));

/** What git says of the files, where that is what it is asked. */
function ofFiles(
  tree: GitTree,
  top: string,
  [verb = '', ...flags]: readonly string[],
  input: string,
): Result<string, Error> | undefined {
  const { files, untracked = [], onMain = {}, moved = {}, steps = [] } = tree;
  const verbs: Readonly<Partial<Record<string, () => Result<string, Error>>>> = {
    'ls-files': () =>
      print(
        typeSafeKeys(files)
          .filter((file) => file.startsWith(top))
          .filter((file) => flags.includes(untracked.includes(file) ? '--others' : '--cached'))
          .map((file) => file.slice(top.length)),
      ),
    'ls-tree': () =>
      print(typeSafeKeys(onMain).map((file) => `100644 blob ${idOf(file)}\t${file}`)),
    'diff-tree': () => print(steps.flatMap((step) => typeSafeEntries(step)).map(stepOf)),
    diff: () =>
      print([
        ...typeSafeEntries(onMain)
          .filter(([file]) => isAskedFor(file, flags))
          .filter(([file, text]) => files[`${top}${file}`] !== text)
          .map(([file]) => {
            const findsMoves = flags.some((one) => one.startsWith('--find-renames'));
            const isThere = files[`${top}${file}`] !== undefined;
            return changeOf(file, isThere, findsMoves ? moved[file] : undefined);
          }),
        ...newIn(tree, top)
          .filter((file) => isAskedFor(file, flags))
          .map((file) => `A\0${file}`),
      ]),
    'cat-file': () => {
      const texts = new Map(typeSafeEntries(onMain).map(([file, text]) => [idOf(file), text]));
      return print(
        input
          .split('\0')
          .slice(0, -1)
          .flatMap((id) => {
            const text = texts.get(id);
            return text === undefined ? [`${id} missing`] : [`${id} blob ${text.length}`, text];
          }),
      );
    },
  };
  return verbs[verb]?.();
}

/** What is said for the first of these words that has an answer. */
const firstOf = (
  answers: GitTree['says'],
  words: readonly string[],
): Result<string, Error> | undefined =>
  words.map((word) => answers?.[word]).find((said) => said !== undefined);

/** Git over such a tree. With no file on main, no plan was there before. */
export function gitOver(tree: GitTree): GitRunner {
  return (args, cwd, input = '') => {
    const folder = `${withSlashes(cwd)}/`.replace('//', '/');
    const top = tree.tops
      .toSorted((a, b) => b.length - a.length)
      .find((one) => folder.startsWith(one));
    if (top === undefined) {
      return err(new Error('not a git repository'));
    }
    return (
      firstOf(tree.says, args) ??
      ofFiles(tree, top, args, input) ??
      firstOf(OF_A_BRANCH, args) ??
      ok(`${top.replace(/(?<=.)\/$/u, '')}\n${folder.slice(top.length)}\n`)
    );
  };
}
