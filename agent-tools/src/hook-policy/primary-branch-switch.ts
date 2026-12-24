import { isAbsolute, resolve } from 'node:path';

import { collectInvocationArguments } from './argv-options.js';
import { gitCheckout, gitSwitch } from './argv-tables-git-branches.js';
import { commandOf, type CommandReading } from './command-reading.js';
import { asksForHelp, readSubcommand } from './gh-reads.js';
import { readGitGlobalOptions } from './git-global-reading.js';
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
  /** Asked only where a word names it, so that a throw touches no other command. */
  readonly home: () => string;
  readonly primary: PrimaryCheckout;
}

/** The home folder at the start of a word, as a shell expands it. */
const HOME = /^(?:~|\$HOME|\$\{HOME\})(?=\/|$)/u;

/** A word with the home folder in place; `undefined` where that is not known. */
function withHome(text: string, home: () => string): string | undefined {
  try {
    return text.replace(HOME, () => home());
  } catch {
    return undefined;
  }
}

/** The place whose folder a word names, read from another place. */
function placeNamed(text: string | undefined, at: CommandPlace): CommandPlace {
  const path = text === undefined ? undefined : withHome(text, at.home);
  if (path === undefined || /[$`*?]|^~/u.test(path)) {
    return { ...at, folder: undefined };
  }
  return {
    ...at,
    folder: isAbsolute(path) ? resolve(path) : at.folder && resolve(at.folder, path),
  };
}

/** The options that leave the branch, whatever is named with them. */
const LEAVES = ['b', 'B', 'create', 'force-create', 'orphan', 'detach', 'track'];

/**
 * Whether `git switch` or `git checkout`, given these words, does anything there but return to the
 * default branch. A lone word of `git checkout` may be a path; it is not told from a branch.
 */
function leavesBranch(name: string, args: readonly ShellWord[], at: CommandPlace): boolean {
  const table = name === 'switch' ? gitSwitch : gitCheckout;
  const { present, operands } = collectInvocationArguments(args, table, false);
  const [target = '', ...others] = operands;
  const stays = ['', 'HEAD', '@', at.primary.defaultBranch()].includes(target);
  return LEAVES.some((option) => present.has(option)) || (!stays && others.length === 0);
}

function gitSwitches(args: readonly ShellWord[], from: CommandPlace): boolean {
  const [index = 0] = readGitGlobalOptions(args, 0).subcommands;
  const name = args[index]?.text ?? '';
  const rest = args.slice(index + 1);
  if (!/^(?:switch|checkout)$/u.test(name) || rest.some(({ text }) => /^--?h/u.test(text))) {
    return false;
  }
  const at = args
    .slice(0, index)
    .reduce(
      (place, { text }, option) =>
        text === '-C' ? placeNamed(args[option + 1]?.text, place) : place,
      from,
    );
  return at.primary.holds(at.folder) && leavesBranch(name, rest, at);
}

/** Whether `gh` checks a pull request out in the folder it runs in, and not in a worktree it makes. */
function ghSwitches(args: readonly ShellWord[], at: CommandPlace): boolean {
  const texts = args.map(({ text }) => text);
  const [command, sub] = readSubcommand(texts);
  return (
    /^(?:co |pr (?:checkout|co)$)/u.test(`${command} ${sub}`) &&
    !asksForHelp(texts) &&
    !texts.some((text) => text.startsWith('--worktree')) &&
    at.primary.holds(at.folder)
  );
}

/** Whether the commands of a line, read in order, make the switch. */
function lineSwitches(segments: readonly (readonly ShellWord[])[], start: CommandPlace): boolean {
  let at = start;
  return segments.some((words) => {
    const { name, args } = commandOf(words);
    if (/^(?:cd|pushd|popd)$/u.test(name)) {
      at = placeNamed(args.findLast(({ text }) => !/^[-+]/u.test(text))?.text, at);
    }
    return name === 'git' ? gitSwitches(args, at) : name === 'gh' && ghSwitches(args, at);
  });
}

/** Whether a line switches the primary checkout's branch, by its own commands. */
export function switchesPrimaryBranch(reading: CommandReading, start?: CommandPlace): boolean {
  const lines = reading.commands().filter((read) => read.reading === 'line');
  return start !== undefined && lines.some(({ segments }) => lineSwitches(segments, start));
}
