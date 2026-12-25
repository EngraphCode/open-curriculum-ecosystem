import type { OptionSpec } from './argv-option-spec.js';
import { collectInvocationArguments } from './argv-options.js';
import { gitCommit } from './argv-tables-git-commits.js';
import { gitPush, gitRevert } from './argv-tables-git.js';
import { commandsOfLine, gitSubcommand, type PlacedCommand } from './command-place.js';
import { commandOf, type CommandReading } from './command-reading.js';
import type { CommandPlace } from './primary-branch-switch.js';
import type { BlockedPatternEntry } from './types.js';

/**
 * Whether a command line commits or pushes with git in a checkout whose hooks
 * are not installed, where git would run none of its checks. What is staged
 * makes no difference: the install reads the files on disk, so a mend of the
 * install is made there, the hooks are installed, and then it is committed.
 *
 * @packageDocumentation
 */

/** A git command that runs hooks: its options, and those with which it makes no commit. */
interface Reliance {
  readonly options: readonly OptionSpec[];
  readonly without: readonly string[];
}

const HELP: OptionSpec = { name: 'help', short: 'h' };

/** The options of `git merge` that bear on whether it commits, and those that take a value (git 2.54, `git merge -h`). */
const gitMerge: readonly OptionSpec[] = [
  { name: 'abort' },
  { name: 'quit' },
  { name: 'quiet', short: 'q' },
  { name: 'no-commit' },
  { name: 'commit', overrides: ['no-commit'] },
  { name: 'squash' },
  { name: 'no-squash', overrides: ['squash'] },
  { name: 'ff-only' },
  { name: 'ff', overrides: ['ff-only'] },
  { name: 'no-ff', overrides: ['ff-only'] },
  { name: 'cleanup', arg: 'required' },
  { name: 'strategy', short: 's', arg: 'required' },
  { name: 'strategy-option', short: 'X', arg: 'required' },
  { name: 'message', short: 'm', arg: 'required' },
  { name: 'file', short: 'F', arg: 'required' },
  { name: 'into-name', arg: 'required' },
  { name: 'gpg-sign', short: 'S', arg: 'optional' },
];

/** `git cherry-pick` has the options of `git revert` that matter here. */
const PICK: Reliance = { options: gitRevert, without: ['abort', 'quit', 'no-commit'] };

/** Each git command that the guard judges here, by its name. */
const RELIANCES: ReadonlyMap<string, Reliance> = new Map([
  ['commit', { options: [...gitCommit, { name: 'dry-run' }], without: ['dry-run'] }],
  ['merge', { options: gitMerge, without: ['abort', 'quit', 'no-commit', 'squash', 'ff-only'] }],
  ['cherry-pick', PICK],
  ['revert', PICK],
  ['push', { options: gitPush, without: [] }],
]);

/** Whether `HUSKY=0` stands on a command, or on the one it is nested in. */
function isSwitchedOff({ words, within }: PlacedCommand): boolean {
  return (
    commandOf(words).before.some(({ text }) => text === 'HUSKY=0') ||
    (within !== undefined && isSwitchedOff(within))
  );
}

/** Whether a git command is told where its repository is, so that its folder does not say. */
function namesRepository({ words, args }: PlacedCommand, sub: PlacedCommand): boolean {
  const options = args.slice(0, args.length - sub.args.length);
  return (
    options.some(({ text }) => /^--(?:git-dir|work-tree)(?:=|$)/u.test(text)) ||
    commandOf(words).before.some(({ text }) => /^GIT_(?:DIR|WORK_TREE|COMMON_DIR)=/u.test(text))
  );
}

/** The git subcommand that a command runs, where it is one that runs hooks. */
function reliantSubcommand(command: PlacedCommand): PlacedCommand | undefined {
  const sub = command.name === 'git' ? gitSubcommand(command) : undefined;
  const reliance = sub === undefined ? undefined : RELIANCES.get(sub.name);
  if (sub === undefined || reliance === undefined) {
    return undefined;
  }
  const { present } = collectInvocationArguments(sub.args, [...reliance.options, HELP], false);
  const isJudged =
    ![HELP.name, ...reliance.without].some((option) => present.has(option)) &&
    !namesRepository(command, sub) &&
    !isSwitchedOff(command);
  return isJudged ? sub : undefined;
}

/** The folders where a line runs such a command. */
function reliantFolders(line: string, start: string | undefined): ReadonlySet<string> {
  const folders = commandsOfLine(line, start)
    .flat()
    .map((command) => reliantSubcommand(command)?.folder)
    .filter((folder) => folder !== undefined);
  return new Set(folders);
}

/** The checkouts of a line whose hooks are not installed; each folder is asked about once. */
function unhookedCheckouts(line: string, place: CommandPlace | undefined): readonly string[] {
  const hooks = place?.hooks;
  return hooks === undefined
    ? []
    : [...reliantFolders(line, place?.folder)]
        .map((folder) => hooks.checkoutLacking(folder))
        .filter((checkout) => checkout !== undefined);
}

/** Whether some command of a line needs hooks that are not installed. */
export function hooksCannotRun(reading: CommandReading, place?: CommandPlace): boolean {
  return unhookedCheckouts(reading.command, place).length > 0;
}

/** How to install the hooks of a checkout; its path is given only where a shell reads it as it stands. */
function installing(checkout: string): string {
  return /[\p{C}\p{Zl}\p{Zp}"$`\\!]/u.test(checkout)
    ? 'run `pnpm prepare` at the top of that checkout'
    : `run \`pnpm --dir "${checkout}" prepare\``;
}

/** The entry that refused a line, with the way to install the hooks filled in. */
export function namingCheckout(
  entry: BlockedPatternEntry,
  line: string,
  place: CommandPlace | undefined,
): BlockedPatternEntry {
  const refused =
    entry.match === 'hooks-cannot-run' ? unhookedCheckouts(line, place)[0] : undefined;
  return refused === undefined
    ? entry
    : {
        ...entry,
        reappraisal: entry.reappraisal?.replace('<install>', () => installing(refused)),
      };
}
