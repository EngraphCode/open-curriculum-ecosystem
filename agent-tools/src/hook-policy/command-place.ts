import { isAbsolute, resolve } from 'node:path';

import { MAX_NESTED_SCAN_DEPTH, nestedCommands } from './argv-nested.js';
import { commandOf, readCommand } from './command-reading.js';
import { readGitGlobalOptions } from './git-global-reading.js';
import { segmentCommand, type ShellWord, type Subshell } from '../shell/shell-words.js';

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
  /** The command in whose words this one is nested. */
  readonly within?: PlacedCommand;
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

/** Every command of a line, the ones nested in its words read from the folder they run in. */
function commandsIn(
  segments: readonly (readonly ShellWord[])[],
  start: string | undefined,
  depth = 0,
  within?: PlacedCommand,
): readonly PlacedCommand[] {
  const placed = placedCommands(segments, start);
  const commands = within === undefined ? placed : placed.map((run) => ({ ...run, within }));
  return commands.flatMap((command) => [
    command,
    ...(depth < MAX_NESTED_SCAN_DEPTH ? nestedCommands(command.words) : []).flatMap((body) =>
      commandsIn(segmentCommand(body), command.folder, depth + 1, command),
    ),
  ]);
}

/** The commands of a line that runs in `folder`, once for each way a shell may read the line. */
export function commandsOfLine(
  command: string,
  folder: string | undefined,
): readonly (readonly PlacedCommand[])[] {
  return readCommand(command)
    .commands()
    .filter((read) => read.reading === 'line')
    .map(({ segments }) => commandsIn(segments, folder));
}

/**
 * The readings of one operand: placed, unless it begins with what only the shell
 * can tell; and, where a variable stands in it or no folder is known, as a name
 * with no place, which is relative.
 */
export function readingsOf(operand: string, folder: string | undefined): readonly string[] {
  const placed =
    /^[~$`]/u.test(operand) || (folder === undefined && !isAbsolute(operand))
      ? []
      : [resolve(folder ?? '/', operand)];
  return placed.length === 0 || /[$`]/u.test(operand)
    ? [...placed, operand.replace(/^\/+/u, '')]
    : placed;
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
