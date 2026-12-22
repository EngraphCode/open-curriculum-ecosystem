/**
 * The `worktree-env` command: give the worktree it is run in the primary
 * checkout's `.env.local` files.
 *
 * @remarks
 * Everything is settled before the first write: which checkout is the source
 * and which the target, and that git ignores every name the command could
 * create. The output is an outcome and a path for each file, and no text
 * of any file, in a failure included.
 *
 * @packageDocumentation
 */

import { isAbsolute, relative, sep } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import type { LogSink } from '../skill-use/log-sink.js';

import { copyEnvFiles, ENV_FILES, isFailure, type EnvFiles } from './copy-env-files.js';

const NOTHING_WRITTEN = 'nothing was written';

/** The command's help. */
export const WORKTREE_ENV_HELP_TEXT = [
  'Usage: agent-tools worktree-env',
  '',
  "Copy the primary checkout's .env.local files into the worktree this is run",
  'in. Run it when a job in the worktree needs the Oak API or Elasticsearch,',
  'and not as part of setting up every worktree.',
  '',
  'It takes no arguments (--help prints this). The files, wherever the primary',
  'checkout has one:',
  ...ENV_FILES.map((path) => `  ${path}`),
  '',
  'It prints an outcome and the path for each file, and never any of its text:',
  '  copied               the worktree now has its own copy, readable by its',
  '                       owner alone (on Windows, only as private as its',
  '                       folder)',
  '  kept (same)          the worktree already had this file, left as it was;',
  "                       it is the same as the primary checkout's",
  '  kept (differs)       as above, and it is not the same. An interrupted copy',
  '                       shows as this: delete it and run again only if you',
  '                       know the copy was interrupted, otherwise leave it',
  '                       and ask the owner',
  '  kept (not compared)  something was already there, left as it was; it is a',
  '                       link, or one of the two files could not be read',
  '  absent               the primary checkout has no such file',
  '  failed               it could not be copied, for want of its folder where',
  '                       it says so; the others were still tried',
  '',
  'It writes nothing when run in the primary checkout, or when git does not',
  'ignore one of the paths in the worktree.',
  '',
  'Exit: 0 done, 1 refused or a file failed, 2 usage.',
  '',
  'Example, in a worktree:',
  '  pnpm agent-tools:worktree-env',
].join('\n');

/** What the command is given: its arguments, where it runs, and its ports. */
export interface WorktreeEnvCliInput {
  readonly argv: readonly string[];
  readonly cwd: string;
  /** Every checkout git lists for the repository, the primary first; throws when git fails. */
  readonly listCheckouts: () => readonly string[];
  /** Whether git ignores a path in a checkout. */
  readonly checkIgnored: LogSink['checkIgnored'];
  readonly files: EnvFiles;
}

interface WorktreeEnvCliResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

/**
 * Run the command.
 *
 * @param input - The arguments, the directory and the ports.
 * @returns The exit code and both streams' text.
 */
export function runWorktreeEnvCli(input: WorktreeEnvCliInput): WorktreeEnvCliResult {
  const [first, ...rest] = input.argv;
  if (rest.length === 0 && (first === '--help' || first === '-h')) {
    return { exitCode: 0, stdout: `${WORKTREE_ENV_HELP_TEXT}\n`, stderr: '' };
  }
  if (first !== undefined) {
    return {
      exitCode: 2,
      stdout: '',
      stderr: `worktree-env: it takes no arguments\n\n${WORKTREE_ENV_HELP_TEXT}\n`,
    };
  }

  const checkouts = settle(input);
  if (!checkouts.ok) {
    return {
      exitCode: 1,
      stdout: '',
      stderr: `worktree-env: ${checkouts.error}; ${NOTHING_WRITTEN}\n`,
    };
  }
  const outcomes = copyEnvFiles(checkouts.value.primary, checkouts.value.worktree, input.files);
  return {
    exitCode: outcomes.some(({ outcome }) => isFailure(outcome)) ? 1 : 0,
    stdout: outcomes.map(({ path, outcome }) => `${outcome} ${path}\n`).join(''),
    stderr: '',
  };
}

interface Checkouts {
  readonly primary: string;
  readonly worktree: string;
}

/** The source and the target, or why the command must not write. */
function settle(input: WorktreeEnvCliInput): Result<Checkouts, string> {
  let listed: readonly string[];
  try {
    listed = input.listCheckouts();
  } catch {
    return err("git could not list the repository's checkouts");
  }
  const [primary] = listed;
  const worktree = checkoutHolding(input.cwd, listed);
  if (primary === undefined || worktree === undefined) {
    return err('this folder is in no checkout git lists');
  }
  if (worktree === primary) {
    return err('this is the primary checkout; run it inside a worktree');
  }
  for (const path of ENV_FILES) {
    const check = input.checkIgnored(worktree, path);
    if (!check.ignored) {
      return err(`${path}: ${check.reason}`);
    }
  }
  return ok({ primary, worktree });
}

/** The checkout a directory lies in: the deepest, since a worktree can lie inside the primary checkout. */
function checkoutHolding(cwd: string, checkouts: readonly string[]): string | undefined {
  return checkouts
    .filter((checkout) => holds(checkout, cwd))
    .reduce<string | undefined>(
      (deepest, checkout) =>
        deepest === undefined || checkout.length > deepest.length ? checkout : deepest,
      undefined,
    );
}

function holds(directory: string, path: string): boolean {
  const below = relative(directory, path);
  return below !== '..' && !below.startsWith(`..${sep}`) && !isAbsolute(below);
}
