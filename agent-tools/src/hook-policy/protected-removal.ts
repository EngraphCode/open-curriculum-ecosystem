import type { OptionSpec } from './argv-option-spec.js';
import { collectInvocationArguments, isRunByFind } from './argv-options.js';
import { gitSubcommand, readingsOf, type PlacedCommand } from './command-place.js';
import type { ActAt } from './protected-files.js';

/**
 * The paths that a command deletes or moves, by `rm`, `unlink`, `mv`,
 * `git rm` and `git mv`, each placed by the folder its command runs in.
 *
 * @packageDocumentation
 */

/** The option by which `git rm` and `git mv` change nothing; `mv -n` still moves. */
const GIT_OPTIONS: readonly OptionSpec[] = [{ name: 'dry-run', short: 'n' }];

/** The commands that delete or move what they name, and git's. */
const REMOVERS: ReadonlySet<string> = new Set(['rm', 'unlink', 'mv']);
const GIT_REMOVERS: ReadonlySet<string> = new Set(['rm', 'mv']);

/** The paths at which a move or a copy into the folder `target` puts what it is given, by the names it is given. */
export function landings(sources: readonly string[], target: string): readonly string[] {
  return (/[$`]|^~/u.test(target) ? [] : sources)
    .map((source) => source.split('/').findLast(Boolean) ?? '')
    .filter((name) => !/^\.{0,2}$|\*/u.test(name))
    .map((name) => `${target}/${name}`);
}

/** What a command that receives these operands does, and where. */
function actsOn(operands: readonly string[], moves: boolean): readonly ActAt[] {
  const target = moves && operands.length > 1 ? operands.at(-1) : undefined;
  if (target === undefined) {
    return operands.map((path) => ({ path, act: 'remove' }));
  }
  const sources = operands.slice(0, -1);
  return [
    ...sources.map((path): ActAt => ({ path, act: 'remove' })),
    ...[target, ...landings(sources, target)].map((path): ActAt => ({ path, act: 'replace' })),
  ];
}

/** What one command deletes, moves or puts in another's place. */
export function removalsOf(command: PlacedCommand): readonly ActAt[] {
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
