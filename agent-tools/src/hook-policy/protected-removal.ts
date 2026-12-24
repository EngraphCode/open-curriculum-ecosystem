import { isAbsolute, resolve } from 'node:path';

import { MAX_NESTED_SCAN_DEPTH, nestedCommands } from './argv-nested.js';
import type { OptionSpec } from './argv-option-spec.js';
import { collectInvocationArguments, isRunByFind } from './argv-options.js';
import { gitSubcommand, placedCommands, type PlacedCommand } from './command-place.js';
import { readCommand } from './command-reading.js';
import type { FileAct } from './protected-files.js';
import { segmentCommand, type ShellWord } from '../shell/shell-words.js';

/**
 * The paths that a command line deletes or moves, by `rm`, `unlink`, `mv`,
 * `git rm` and `git mv`, each placed by the folder its command runs in.
 *
 * @packageDocumentation
 */

/** A path, and what the command does there. */
interface Removal {
  readonly path: string;
  readonly act: FileAct;
}

/** The option by which `git rm` and `git mv` change nothing; `mv -n` still moves. */
const GIT_OPTIONS: readonly OptionSpec[] = [{ name: 'dry-run', short: 'n' }];

/** The commands that delete or move what they name, and git's. */
const REMOVERS: ReadonlySet<string> = new Set(['rm', 'unlink', 'mv']);
const GIT_REMOVERS: ReadonlySet<string> = new Set(['rm', 'mv']);

/** Every command of a line, the ones nested in its words read from the folder they run in. */
function commandsIn(
  segments: readonly (readonly ShellWord[])[],
  start: string | undefined,
  depth = 0,
): readonly PlacedCommand[] {
  return placedCommands(segments, start).flatMap((command) => [
    command,
    ...(depth < MAX_NESTED_SCAN_DEPTH ? nestedCommands(command.words) : []).flatMap((body) =>
      commandsIn(segmentCommand(body), command.folder, depth + 1),
    ),
  ]);
}

/**
 * The readings of one operand: placed, unless it begins with what only the shell
 * can tell; and, where a variable stands in it or no folder is known, as a name
 * with no place, which is relative.
 */
function readingsOf(operand: string, folder: string | undefined): readonly string[] {
  const placed =
    /^[~$`]/u.test(operand) || (folder === undefined && !isAbsolute(operand))
      ? []
      : [resolve(folder ?? '/', operand)];
  return placed.length === 0 || /[$`]/u.test(operand)
    ? [...placed, operand.replace(/^\/+/u, '')]
    : placed;
}

/** Where a move into a folder puts what it moves; none for a `*` or a target that only the shell can tell. */
function landings(sources: readonly string[], target: string): readonly string[] {
  return (/[$`]|^~/u.test(target) ? [] : sources)
    .map((source) => source.split('/').findLast(Boolean) ?? '')
    .filter((name) => !/^\.{0,2}$|\*/u.test(name))
    .map((name) => `${target}/${name}`);
}

/** What a command that receives these operands does, and where. */
function actsOn(operands: readonly string[], moves: boolean): readonly Removal[] {
  const target = moves && operands.length > 1 ? operands.at(-1) : undefined;
  if (target === undefined) {
    return operands.map((path) => ({ path, act: 'remove' }));
  }
  const sources = operands.slice(0, -1);
  return [
    ...sources.map((path): Removal => ({ path, act: 'remove' })),
    ...[target, ...landings(sources, target)].map((path): Removal => ({ path, act: 'replace' })),
  ];
}

/** What one command deletes, moves or puts in another's place. */
function removalsOf(command: PlacedCommand): readonly Removal[] {
  const isGit = command.name === 'git';
  const { name, args, folder } = isGit ? gitSubcommand(command) : command;
  if (!(isGit ? GIT_REMOVERS : REMOVERS).has(name)) {
    return [];
  }
  const { present, operands } = collectInvocationArguments(
    args,
    isGit ? GIT_OPTIONS : [],
    isRunByFind(command.words),
  );
  return present.has('dry-run')
    ? []
    : actsOn(operands, name === 'mv').flatMap(({ path, act }) =>
        readingsOf(path, folder).map((read) => ({ path: read, act })),
      );
}

/** What the commands of a line delete, move or replace, for a line that runs in `folder`. */
export function removalsIn(command: string, folder: string | undefined): readonly Removal[] {
  return readCommand(command)
    .commands()
    .filter((read) => read.reading === 'line')
    .flatMap(({ segments }) => commandsIn(segments, folder).flatMap(removalsOf));
}
