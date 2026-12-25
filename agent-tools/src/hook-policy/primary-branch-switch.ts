import { collectInvocationArguments } from './argv-options.js';
import { gitCheckout, gitSwitch } from './argv-tables-git-branches.js';
import type { CheckoutHooks } from './checkout-hooks.js';
import type { ClosedRepositories } from './closed-repositories.js';
import { gitSubcommand, placedCommands, type PlacedCommand } from './command-place.js';
import type { CommandReading } from './command-reading.js';
import { asksForHelp, readSubcommand } from './gh-reads.js';
import type { PrimaryCheckout } from './primary-checkout.js';
import type { ShellWord } from '../shell/shell-words.js';

/**
 * Whether a command line switches the branch of the clone's primary checkout,
 * whose files every session that works there reads. The folder a command runs
 * in is followed through the line (`cd`, `git -C`). A return to the default
 * branch is allowed.
 *
 * @packageDocumentation
 */

/** Where a command runs, and the checkout that keeps its branch. */
export interface CommandPlace {
  /** An absolute folder; `undefined` where it is not known. */
  readonly folder: string | undefined;
  readonly primary: PrimaryCheckout;
  /** The repositories that the clone closes for writes; where absent, none is asked about. */
  readonly closed?: ClosedRepositories;
  /** The hooks of the checkouts; where absent, none is asked about. */
  readonly hooks?: CheckoutHooks;
}

/** The options that leave the branch, whatever is named with them. */
const LEAVES = ['b', 'B', 'create', 'force-create', 'orphan', 'detach', 'track'];

/**
 * Whether `git switch` or `git checkout`, given these words, does anything there but return to the
 * default branch. A lone word of `git checkout` may be a path; it is not told from a branch.
 */
function leavesBranch({ name, args }: PlacedCommand, primary: PrimaryCheckout): boolean {
  const table = name === 'switch' ? gitSwitch : gitCheckout;
  const { present, operands } = collectInvocationArguments(args, table, false);
  const [target = '', ...others] = operands;
  const stays = ['', 'HEAD', '@', primary.defaultBranch()].includes(target);
  return LEAVES.some((option) => present.has(option)) || (!stays && others.length === 0);
}

function gitSwitches(git: PlacedCommand, primary: PrimaryCheckout): boolean {
  const sub = gitSubcommand(git);
  return (
    /^(?:switch|checkout)$/u.test(sub.name) &&
    !sub.args.some(({ text }) => /^--?h/u.test(text)) &&
    primary.holds(sub.folder) &&
    leavesBranch(sub, primary)
  );
}

/** Whether `gh` checks a pull request out in the folder it runs in, and not in a worktree it makes. */
function ghSwitches({ args, folder }: PlacedCommand, primary: PrimaryCheckout): boolean {
  const texts = args.map(({ text }) => text);
  const [command, sub] = readSubcommand(texts);
  return (
    /^(?:co |pr (?:checkout|co)$)/u.test(`${command} ${sub}`) &&
    !asksForHelp(texts) &&
    !texts.some((text) => text.startsWith('--worktree')) &&
    primary.holds(folder)
  );
}

/** Whether the commands of a line, read in order, make the switch. */
function lineSwitches(segments: readonly (readonly ShellWord[])[], start: CommandPlace): boolean {
  const { folder, primary } = start;
  return placedCommands(segments, folder).some((command) =>
    command.name === 'git'
      ? gitSwitches(command, primary)
      : command.name === 'gh' && ghSwitches(command, primary),
  );
}

/** Whether a line switches the primary checkout's branch, by its own commands. */
export function switchesPrimaryBranch(reading: CommandReading, start?: CommandPlace): boolean {
  const lines = reading.commands().filter((read) => read.reading === 'line');
  return start !== undefined && lines.some(({ segments }) => lineSwitches(segments, start));
}
