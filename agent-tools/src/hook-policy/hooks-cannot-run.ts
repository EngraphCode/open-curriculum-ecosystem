import type { OptionSpec } from './argv-option-spec.js';
import { collectInvocationArguments } from './argv-options.js';
import { gitCommit } from './argv-tables-git-commits.js';
import { gitPush, gitRevert } from './argv-tables-git.js';
import type { CheckoutHooks } from './checkout-hooks.js';
import { commandsOfLine, gitSubcommand, type PlacedCommand } from './command-place.js';
import { commandOf, type CommandReading } from './command-reading.js';
import type { CommandPlace } from './primary-branch-switch.js';
import type { BlockedPatternEntry } from './types.js';

/**
 * Whether a command line commits or pushes with git in a checkout whose hooks
 * are not installed, where git would run none of its checks. A commit of what
 * the install itself is made from may be the mend that the install needs: it
 * passes with a note.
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

/** What the install or the hooks are made from, as git names it from the top of the checkout. */
const MADE_FROM = /^(?:pnpm-lock\.yaml|pnpm-workspace\.yaml|\.husky\/.*|(?:.*\/)?package\.json)$/su;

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

/** A checkout whose hooks are not installed, and whether a line only commits a mend of the install there. */
interface Unhooked {
  readonly checkout: string;
  readonly isMend: boolean;
}

/** The checkout that holds a folder, where its hooks are not installed; none where git does not say what a commit has staged. */
function unhookedAt(folder: string, isCommit: boolean, hooks: CheckoutHooks): readonly Unhooked[] {
  const checkout = hooks.checkoutLacking(folder);
  if (checkout === undefined) {
    return [];
  }
  const staged = isCommit ? hooks.stagedNames(checkout) : [];
  return staged === undefined
    ? []
    : [{ checkout, isMend: staged.some((name) => MADE_FROM.test(name)) }];
}

/** The folders where a line runs such a command, each with whether all that it runs there is a commit. */
function reliantFolders(line: string, start: string | undefined): ReadonlyMap<string, boolean> {
  const isCommitAlone = new Map<string, boolean>();
  for (const command of commandsOfLine(line, start).flat()) {
    const sub = reliantSubcommand(command);
    if (sub?.folder !== undefined) {
      const before = isCommitAlone.get(sub.folder) ?? true;
      isCommitAlone.set(sub.folder, before && sub.name === 'commit');
    }
  }
  return isCommitAlone;
}

/** The checkouts of a line whose hooks are not installed; each folder is asked about once. */
function unhookedCheckouts(line: string, place: CommandPlace | undefined): readonly Unhooked[] {
  const hooks = place?.hooks;
  return hooks === undefined
    ? []
    : [...reliantFolders(line, place?.folder)].flatMap(([folder, isCommit]) =>
        unhookedAt(folder, isCommit, hooks),
      );
}

/** Whether some command of a line needs hooks that are not installed, and is no mend of the install. */
export function hooksCannotRun(reading: CommandReading, place?: CommandPlace): boolean {
  return unhookedCheckouts(reading.command, place).some(({ isMend }) => !isMend);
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
    entry.match === 'hooks-cannot-run'
      ? unhookedCheckouts(line, place).find(({ isMend }) => !isMend)
      : undefined;
  return refused === undefined
    ? entry
    : {
        ...entry,
        reappraisal: entry.reappraisal?.replace('<install>', () => installing(refused.checkout)),
      };
}

/** The note on a commit that passes as the mend of an install; `undefined` for any other line. */
export function unhookedMendNote(
  line: string,
  place: CommandPlace | undefined,
): string | undefined {
  const mend = unhookedCheckouts(line, place).find(({ isMend }) => isMend);
  return mend === undefined
    ? undefined
    : '[hook-policy] The hooks of this checkout are not installed, so none runs on this commit of ' +
        `what the install is made from. After it, ${installing(mend.checkout)}, and let the push run the checks.`;
}
