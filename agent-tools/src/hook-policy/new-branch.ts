import { posix } from 'node:path';

import type { OptionSpec } from './argv-option-spec.js';
import {
  collectInvocationArguments,
  isRunByFind,
  type InvocationArguments,
} from './argv-options.js';
import { gitCheckout, gitSwitch } from './argv-tables-git-branches.js';
import { gitBranch, gitWorktreeAdd } from './argv-tables-git.js';
import { commandsOfLine, gitSubcommand, type PlacedCommand } from './command-place.js';

/**
 * The branches that a command line would make, by the words of its `git worktree add`,
 * `git branch`, `git switch` and `git checkout`. Whether a branch of the name is there
 * already is for the caller to ask: such a command then makes none.
 *
 * @packageDocumentation
 */

/** One branch that a command would make. */
export interface NewBranch {
  /** Its name as the line writes it; empty where the line does not give it. */
  readonly name: string;
  /** The folder that git runs in; `undefined` where it is not known. */
  readonly folder: string | undefined;
}

/** The options of `git switch` and `git checkout` whose value is the name of a branch to make. */
const NAMES_A_BRANCH = ['b', 'B', 'create', 'force-create', 'orphan'];

/** The options with which `git branch` lists, shows, deletes, moves or sets, and makes nothing. */
const MAKES_NO_BRANCH = [
  'delete',
  'move',
  'list',
  'show-current',
  'remotes',
  'all',
  'contains',
  'no-contains',
  'merged',
  'no-merged',
  'points-at',
  'set-upstream-to',
  'unset-upstream',
  'edit-description',
];

/** The value of the first of the options that is there; empty where its value is not. */
function valueOf(
  { present, values }: InvocationArguments,
  options: readonly string[],
): string | undefined {
  const given = options.find((option) => present.has(option));
  return given === undefined ? undefined : (values.get(given) ?? '');
}

function madeByMove(given: InvocationArguments): string | undefined {
  return valueOf(given, NAMES_A_BRANCH);
}

function madeByBranch({ present, operands }: InvocationArguments): string | undefined {
  if (MAKES_NO_BRANCH.some((option) => present.has(option))) {
    return undefined;
  }
  return present.has('copy') ? operands.at(-1) : operands[0];
}

/** With no name and no commit given, git names the branch after the folder. */
function madeByWorktree(given: InvocationArguments): string | undefined {
  const named = valueOf(given, ['b', 'B']);
  const [folder, commit] = given.operands;
  if (named !== undefined || folder === undefined) {
    return named;
  }
  return commit !== undefined || given.present.has('detach') ? undefined : posix.basename(folder);
}

/** How the words of one subcommand are read. */
interface Maker {
  readonly table: readonly OptionSpec[];
  readonly made: (given: InvocationArguments) => string | undefined;
}

const MAKERS: ReadonlyMap<string, Maker> = new Map([
  ['switch', { table: gitSwitch, made: madeByMove }],
  ['checkout', { table: gitCheckout, made: madeByMove }],
  ['branch', { table: gitBranch, made: madeByBranch }],
  ['worktree add', { table: gitWorktreeAdd, made: madeByWorktree }],
]);

/** What a `git` command runs, a word such as `add` of `git worktree add` read as part of its name. */
function subcommandOf(git: PlacedCommand): PlacedCommand {
  const sub = gitSubcommand(git);
  const [act, ...args] = sub.args;
  return sub.name === 'worktree' && act !== undefined
    ? { ...sub, name: `worktree ${act.text}`, args }
    : sub;
}

/** The branch that one command would make, if any. */
function madeBy(command: PlacedCommand): readonly NewBranch[] {
  if (command.name !== 'git') {
    return [];
  }
  const { name, args, folder } = subcommandOf(command);
  const maker = MAKERS.get(name);
  if (maker === undefined || args.some(({ text }) => text === '-h' || text === '--help')) {
    return [];
  }
  const given = collectInvocationArguments(args, maker.table, isRunByFind(command.words));
  const made = maker.made(given);
  return made === undefined ? [] : [{ name: made, folder }];
}

/** Every branch that a line run in `folder` would make, in the order of the line, for each way a shell may read it. */
export function newBranchesOf(command: string, folder: string | undefined): readonly NewBranch[] {
  return commandsOfLine(command, folder).flatMap((line) => line.flatMap(madeBy));
}
