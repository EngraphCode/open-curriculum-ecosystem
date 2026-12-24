import type { OptionSpec } from './argv-option-spec.js';

/**
 * The option tables of `git commit` and `git am`, the subcommands whose `-n`
 * is `--no-verify`, for the argument-aware Bash-guard matcher. They are
 * grounded on git 2.54's own usage text (`git commit -h`, `git am -h`). On
 * `git push` and `git add` the letter is a dry run, on `git merge` and
 * `git rebase` it leaves out the diffstat, and on `git revert` and
 * `git cherry-pick` it makes no commit. See the tables module for what a table
 * needs to be complete for.
 *
 * @packageDocumentation
 */

/** Whether the hooks run: each spelling cancels the other, last on the line wins. */
const runsHooks: readonly OptionSpec[] = [
  { name: 'no-verify', short: 'n', overrides: ['verify'] },
  { name: 'verify', overrides: ['no-verify'] },
];

/** The options that share the prefix `--no-ver` or `--ver`, or `--no-v`, and those that take a value. */
export const gitCommit: readonly OptionSpec[] = [
  ...runsHooks,
  { name: 'verbose', short: 'v' },
  { name: 'no-verbose' },
  { name: 'file', short: 'F', arg: 'required' },
  { name: 'author', arg: 'required' },
  { name: 'date', arg: 'required' },
  { name: 'message', short: 'm', arg: 'required' },
  { name: 'reedit-message', short: 'c', arg: 'required' },
  { name: 'reuse-message', short: 'C', arg: 'required' },
  { name: 'fixup', arg: 'required' },
  { name: 'squash', arg: 'required' },
  { name: 'trailer', arg: 'required' },
  { name: 'template', short: 't', arg: 'required' },
  { name: 'cleanup', arg: 'required' },
  { name: 'gpg-sign', short: 'S', arg: 'optional' },
  { name: 'unified', short: 'U', arg: 'required' },
  { name: 'inter-hunk-context', arg: 'required' },
  { name: 'untracked-files', short: 'u', arg: 'optional' },
  { name: 'pathspec-from-file', arg: 'required' },
  { name: 'pathspec-file-nul' },
];

/** The options that bear on reading `-n`: those that take a value. */
export const gitAm: readonly OptionSpec[] = [
  ...runsHooks,
  { name: 'quoted-cr', arg: 'required' },
  { name: 'whitespace', arg: 'required' },
  { name: 'directory', arg: 'required' },
  { name: 'exclude', arg: 'required' },
  { name: 'include', arg: 'required' },
  { name: 'C', short: 'C', arg: 'required', shortOnly: true },
  { name: 'p', short: 'p', arg: 'required', shortOnly: true },
  { name: 'patch-format', arg: 'required' },
  { name: 'resolvemsg', arg: 'required' },
  { name: 'gpg-sign', short: 'S', arg: 'optional' },
  { name: 'empty', arg: 'required' },
];
