import { isAbsolute, resolve } from 'node:path';

import { commandOf } from './command-reading.js';
import { readGitGlobalOptions } from './git-global-reading.js';
import type { ShellWord, Subshell } from '../shell/shell-words.js';

/**
 * The folder each command of a line runs in, followed through the line (`cd`,
 * `git -C`); a `cd` in a sub-shell ends with it. A folder is absolute, or `undefined` where it is not known.
 *
 * @packageDocumentation
 */

/** One simple command, read to its command word, and the folder it runs in. */
export interface PlacedCommand {
  /** All the words of the command, with what stands before the command word. */
  readonly words: readonly ShellWord[];
  readonly name: string;
  readonly args: readonly ShellWord[];
  readonly folder: string | undefined;
}

/** The folder that a word names, read from another folder. */
function folderNamed(path: string | undefined, from: string | undefined): string | undefined {
  if (path === undefined || /[$`*?]|^~/u.test(path)) {
    return undefined;
  }
  return isAbsolute(path) ? resolve(path) : from && resolve(from, path);
}

/** The commands of a line, read in order from the folder that the line starts in. */
export function placedCommands(
  segments: readonly (readonly ShellWord[])[],
  start: string | undefined,
): readonly PlacedCommand[] {
  // Each shell of the line keeps its own folder; a sub-shell starts in the folder of the one around it.
  const folders = new Map<Subshell | undefined, string | undefined>([[undefined, start]]);
  const folderIn = (shell: Subshell | undefined): string | undefined => {
    let known = shell;
    while (!folders.has(known)) {
      known = known?.outer;
    }
    return folders.get(known);
  };
  return segments.map((words) => {
    const { name, args } = commandOf(words);
    const shell = words[0]?.subshell;
    let folder = folderIn(shell);
    if (/^(?:cd|pushd|popd)$/u.test(name)) {
      folder = folderNamed(args.findLast(({ text }) => !/^[-+]/u.test(text))?.text, folder);
    }
    folders.set(shell, folder);
    return { words, name, args, folder };
  });
}

/** What a `git` command runs: its subcommand, that one's words, and the folder after each `-C`. */
export function gitSubcommand(git: PlacedCommand): PlacedCommand {
  const { args, words } = git;
  const [index = 0] = readGitGlobalOptions(args, 0).subcommands;
  const folder = args
    .slice(0, index)
    .reduce(
      (at, { text }, option) => (text === '-C' ? folderNamed(args[option + 1]?.text, at) : at),
      git.folder,
    );
  return { words, name: args[index]?.text ?? '', args: args.slice(index + 1), folder };
}
