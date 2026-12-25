import { givesToken, valueAt, type CommandWord, type ShellState } from './gh-command-word.js';
import { followAssignment } from './minted-names.js';

/**
 * What a command leaves exported for the commands after it: whether a
 * `GH_TOKEN`, and which `GH_REPO`.
 *
 * @packageDocumentation
 */

/** The commands whose operands are assignments. */
const DECLARES: ReadonlySet<string> = new Set('export declare typeset local readonly'.split(' '));

/** What `export` or `unset` does to an exported variable: the index of the word that gives it, `removed`, or neither (`null`). */
function exportChange({ name, args }: CommandWord, variable: string): number | 'removed' | null {
  const texts = args.map((word) => word.text);
  const removes = name === 'unset' || (name === 'export' && texts.includes('-n'));
  if (removes && texts.includes(variable)) {
    return 'removed';
  }
  const at = texts.findLastIndex((text) => text.startsWith(`${variable}=`));
  return name === 'export' && at !== -1 ? at : null;
}

/** The value of an exported variable after a command, by what the command does to it. */
function afterChange<T>(
  change: ReturnType<typeof exportChange>,
  was: T,
  none: T,
  given: (at: number) => T,
): T {
  if (change === null) {
    return was;
  }
  return change === 'removed' ? none : given(change);
}

/** What is exported for the commands after this one, at the same shell level; follows what it declares. */
export function exportedAfter(
  command: CommandWord,
  state: ShellState,
): Pick<ShellState, 'exported' | 'repository'> {
  if (command.name === '') {
    // An assignment alone changes a variable already exported, and exports nothing.
    return {
      exported: state.exported && command.token,
      repository: state.repository === '' ? '' : command.repository,
    };
  }
  if (DECLARES.has(command.name)) {
    command.args.forEach((_, at) => followAssignment(state.names, command.args, at, state.reading));
  }
  const line = { ...state, words: command.args };
  return {
    exported: afterChange(exportChange(command, 'GH_TOKEN'), state.exported, false, (at) =>
      givesToken(line, at),
    ),
    repository: afterChange(exportChange(command, 'GH_REPO'), state.repository, '', (at) =>
      valueAt(line, at),
    ),
  };
}
