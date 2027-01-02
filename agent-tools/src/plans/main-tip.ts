/**
 * Which commit is the last one of main: that of `origin/main` or, in a repository with no remote, of its
 * own branch `main`. Nothing else is taken, since it could stand for an older main.
 *
 * @packageDocumentation
 */

import { map, ok, type Result } from '@oaknational/result';

import { ask, refuse, type Compared } from './ask-of-main.js';
import type { CouldNotRunError } from './command-result.js';

/** The whole name of main as it is known of the remote. */
const ORIGIN_MAIN = 'refs/remotes/origin/main';
/** The whole name of a repository's own main. */
export const OWN_MAIN = 'refs/heads/main';

/** How to get main as it is now. A clone of another branch alone never gets a newer one until it is told to. */
const FETCH_MAIN =
  'run `git remote set-branches --add origin main`, and then `git fetch origin`, there';

/** The commit that each branch stands at, by the whole name of the branch. */
type Branches = ReadonlyMap<string, string>;

/**
 * Ask git for every branch by its whole name. A tag or another branch can share a short name, and git
 * then takes the one that nobody meant, or none.
 */
const branchesOf = (compared: Compared): Result<Branches, CouldNotRunError> =>
  map(
    ask(
      compared,
      ['for-each-ref', '--format=%(objectname) %(refname)', 'refs/heads', 'refs/remotes'],
      'where its branches stand',
    ),
    (said) =>
      new Map(
        said
          .split('\n')
          .map((line) => line.split(' '))
          .map(([commit = '', name = '']) => [name, commit]),
      ),
  );

/** The whole names that a name can stand for. One of a remote goes first: a branch here can be called `origin/main` too. */
const wholeNamesOf = (name: string): readonly string[] => [
  name,
  `refs/${name}`,
  `refs/remotes/${name}`,
  `refs/heads/${name}`,
];

/** The last commit of main where `origin/main` is known: that one, whatever branch is named, which has to stand there. */
function tipAtOrigin(
  { top, against }: Compared,
  branches: Branches,
  originMain: string,
): Result<string, CouldNotRunError> {
  const name = wholeNamesOf(against).find((one) => branches.has(one));
  if (name === undefined) {
    return refuse(
      'not-a-branch',
      `\`--against\` is given "${against}", and no branch in ${top} has that name. It takes main alone, by the name of its branch, since the plans are compared with no older commit. Leave it out to compare them with origin/main.`,
    );
  }
  return branches.get(name) === originMain
    ? ok(originMain)
    : refuse(
        'not-at-origin-main',
        `${against} stands at another commit than origin/main in ${top}, and the plans are compared with main alone. Leave \`--against\` out. If origin/main is the older of the two, ${FETCH_MAIN}.`,
      );
}

/** The last commit of main where `origin/main` is not known: that of its own `main`, and only where there is no remote. */
function tipWithNoOrigin(compared: Compared, branches: Branches): Result<string, CouldNotRunError> {
  const { top, against } = compared;
  const remotes = ask(compared, ['remote'], 'which remotes it has');
  if (!remotes.ok) {
    return remotes;
  }
  if (remotes.value !== '') {
    return refuse(
      'origin-main-not-fetched',
      `${top} has a remote, and origin/main is not known there, so the plans cannot be compared with those of main. To fetch it, ${FETCH_MAIN}. Where no remote is called origin, first give that name to the one that holds main: \`git remote rename <name> origin\`.`,
    );
  }
  const own = branches.get(OWN_MAIN);
  return own !== undefined && wholeNamesOf(against).includes(OWN_MAIN)
    ? ok(own)
    : refuse(
        'no-main-branch',
        `${top} has no remote, so the plans there are compared with its own branch \`main\` alone. Add \`--against main\` to the command. Where the repository has no commit yet, make the first one on \`main\` before you do that. Where its main branch has another name, call it \`main\`.`,
      );
}

/** Find the last commit of main, or refuse what main is given as. */
export function tipOfMain(compared: Compared): Result<string, CouldNotRunError> {
  const branches = branchesOf(compared);
  if (!branches.ok) {
    return branches;
  }
  const originMain = branches.value.get(ORIGIN_MAIN);
  return originMain === undefined
    ? tipWithNoOrigin(compared, branches.value)
    : tipAtOrigin(compared, branches.value, originMain);
}
