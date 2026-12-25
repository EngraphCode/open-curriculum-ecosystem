import type { OptionSpec } from './argv-option-spec.js';
import { collectInvocationArguments, isRunByFind } from './argv-options.js';
import { readingsOf, type PlacedCommand } from './command-place.js';
import type { ActAt } from './protected-files.js';
import { landings } from './protected-removal.js';
import { outputTargets } from './received-words.js';

/**
 * The files that a command writes over or adds to: the target of a redirect, the
 * files of `tee`, and the place where a `cp` ends.
 *
 * @packageDocumentation
 */

/** The option by which `cp` names its folder first, so that its last operand is only read. */
const CP_OPTIONS: readonly OptionSpec[] = [{ name: 'target-directory', short: 't' }];

/** The files that `tee` and `cp` write among their operands. */
function writtenBy(name: string, operands: readonly string[]): readonly string[] {
  if (name === 'tee') {
    return operands;
  }
  const target = operands.length > 1 ? operands.at(-1) : undefined;
  return name === 'cp' && target !== undefined
    ? [target, ...landings(operands.slice(0, -1), target)]
    : [];
}

/** What one command writes over or adds to, placed by the folder it runs in. */
export function overwritesOf({ words, name, args, folder }: PlacedCommand): readonly ActAt[] {
  const { present, operands } = collectInvocationArguments(args, CP_OPTIONS, isRunByFind(words));
  const written = present.has('target-directory') ? [] : writtenBy(name, operands);
  return [...outputTargets(words), ...written].flatMap((path) =>
    readingsOf(path, folder).map((read): ActAt => ({ path: read, act: 'overwrite' })),
  );
}
