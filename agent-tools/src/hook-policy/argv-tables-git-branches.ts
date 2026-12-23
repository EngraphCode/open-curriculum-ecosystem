import type { OptionSpec } from './argv-option-spec.js';

/**
 * The option tables of `git checkout` and `git switch` for the
 * argument-aware Bash-guard matcher, grounded on git 2.54's own usage text
 * (`git checkout -h`, `git switch -h`). See the tables module for what a
 * table needs to be complete for.
 *
 * @packageDocumentation
 */

/** The options `git checkout` and `git switch` share. */
const gitMoveBetweenBranches: readonly OptionSpec[] = [
  { name: 'guess' },
  { name: 'no-guess' },
  { name: 'quiet', short: 'q' },
  { name: 'no-quiet' },
  { name: 'recurse-submodules', arg: 'optional' },
  { name: 'no-recurse-submodules' },
  { name: 'progress' },
  { name: 'no-progress' },
  { name: 'merge', short: 'm' },
  { name: 'no-merge' },
  { name: 'conflict', arg: 'required' },
  { name: 'no-conflict' },
  { name: 'detach', short: 'd' },
  { name: 'no-detach' },
  { name: 'track', short: 't', arg: 'optional' },
  { name: 'no-track' },
  { name: 'force', short: 'f' },
  { name: 'no-force' },
  { name: 'orphan', arg: 'required' },
  { name: 'no-orphan' },
  { name: 'overwrite-ignore' },
  { name: 'no-overwrite-ignore' },
  { name: 'ignore-other-worktrees' },
  { name: 'no-ignore-other-worktrees' },
];

export const gitCheckout: readonly OptionSpec[] = [
  ...gitMoveBetweenBranches,
  { name: 'b', short: 'b', arg: 'required', shortOnly: true },
  { name: 'B', short: 'B', arg: 'required', shortOnly: true },
  { name: 'l', short: 'l', shortOnly: true },
  { name: 'overlay' },
  { name: 'no-overlay' },
  { name: 'auto-advance' },
  { name: 'no-auto-advance' },
  { name: 'ours', short: '2' },
  { name: 'theirs', short: '3' },
  { name: 'patch', short: 'p' },
  { name: 'no-patch' },
  { name: 'unified', short: 'U', arg: 'required' },
  { name: 'inter-hunk-context', arg: 'required' },
  { name: 'ignore-skip-worktree-bits' },
  { name: 'no-ignore-skip-worktree-bits' },
  { name: 'pathspec-from-file', arg: 'required' },
  { name: 'no-pathspec-from-file' },
  { name: 'pathspec-file-nul' },
  { name: 'no-pathspec-file-nul' },
];

export const gitSwitch: readonly OptionSpec[] = [
  ...gitMoveBetweenBranches,
  { name: 'create', short: 'c', arg: 'required' },
  { name: 'no-create' },
  { name: 'force-create', short: 'C', arg: 'required' },
  { name: 'no-force-create' },
  { name: 'discard-changes' },
  { name: 'no-discard-changes' },
];
