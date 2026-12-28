/**
 * The format and markdown gates: the process edge that runs each tool over
 * git's file universe (`repo-check-universe.ts`), the staged set for the
 * pre-commit hook and the tracked tree for the root gates.
 *
 * @remarks
 * A tracked gate reads the tree through {@link readTrackedTreeResult}, which fails
 * closed: a gate whose git read failed checked nothing, so it fails rather
 * than pass, and a check refuses a tracked file the working tree has lost
 * ({@link planUnlessLost}). Its files run in chunks within the host's
 * {@link argvBudgetBytes}. A check starts up to {@link CHECKS_AT_ONCE} runs side
 * by side; a repair makes one run after another. The gate waits for every run
 * and fails if any of them fails.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { writeErrorLine, writeLine } from '../core/terminal-output.js';

import {
  globSignificantPaths,
  markdownOnly,
  markdownlintArgs,
  prettierArgs,
  trackedCheckFiles,
  trackedMarkdownlintRuns,
  trackedPrettierRuns,
  type MarkdownlintMode,
  type PrettierMode,
  type TrackedTreeReading,
} from './repo-check-files.js';
import { combinedExitCode, failedRunLines, filesOfRun } from './repo-check-run-outcome.js';
import { defaultRuntime } from './repo-check-runtime.js';
import type { RepoCheckRuntime } from './repo-check-types.js';
import { readTrackedTreeResult, stagedFiles } from './repo-check-universe.js';

/** markdownlint over the staged Markdown files (the pre-commit hook). */
export async function runMarkdownlintStaged(
  runtime: RepoCheckRuntime = defaultRuntime,
): Promise<number> {
  const markdown = markdownOnly(stagedFiles(runtime));
  if (markdown.length === 0) {
    writeLine('repo-check markdownlint-staged: no Markdown files');
    return 0;
  }
  return runtime.runInherited('pnpm', markdownlintArgs('check', markdown));
}

/** prettier over the staged files (the pre-commit hook). */
export async function runPrettierStaged(
  runtime: RepoCheckRuntime = defaultRuntime,
): Promise<number> {
  const files = stagedFiles(runtime);
  if (files.length === 0) {
    writeLine('repo-check prettier-staged: no files');
    return 0;
  }
  return runtime.runInherited('pnpm', prettierArgs('check', files));
}

/**
 * The most bytes one run's paths may cost, well under the host's command-line
 * limit: 1 MiB on macOS, shared with the environment, and 32,767 UTF-16 units
 * on Windows, where pnpm launches through the Node binary with no shell. A
 * UTF-8 byte never undercounts a UTF-16 unit, and the Windows budget leaves
 * room for the quotes Node adds around a path holding a space.
 */
function argvBudgetBytes(platform: NodeJS.Platform): number {
  return platform === 'win32' ? 12 * 1024 : 256 * 1024;
}

/** The most runs a check has going at the same time. */
const CHECKS_AT_ONCE = 4;

/**
 * A repair's runs write: prettier's all save one cache file, so two at the
 * same time would lose each other's entries.
 */
const REPAIRS_AT_ONCE = 1;

/** Where a tracked gate's own lines go: what failed or was refused, and what it did. */
export interface GateLines {
  readonly failure: (line: string) => void;
  readonly summary: (line: string) => void;
}

const terminalLines: GateLines = { failure: writeErrorLine, summary: writeLine };

/** What a tracked gate reaches the world through. */
interface GateEdge {
  readonly runtime: RepoCheckRuntime;
  readonly lines: GateLines;
}

/** One run's exit status; a run that throws says why, and counts as failed. */
async function statusOf({ runtime, lines }: GateEdge, args: readonly string[]): Promise<number> {
  try {
    return await runtime.runInherited('pnpm', args);
  } catch (error: unknown) {
    lines.failure(`pnpm: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}

/**
 * Run each planned `pnpm` argv, up to `atOnce` at the same time, and give every
 * exit status in the order of the runs, whichever ended first.
 *
 * @remarks
 * Each lane takes the next run from the one shared iterator until none is left,
 * so every run is made once. A run that throws has failed, and the others go on.
 */
async function runUpTo(
  atOnce: number,
  edge: GateEdge,
  runs: readonly (readonly string[])[],
): Promise<readonly number[]> {
  const statuses: number[] = [];
  const waiting = runs.entries();
  const lane = async (): Promise<void> => {
    for (const [index, args] of waiting) {
      statuses[index] = await statusOf(edge, args);
    }
  };
  await Promise.all(Array.from({ length: atOnce }, lane));
  return statuses;
}

/** A gate's planned `pnpm` runs, or why it refuses to run. */
type GatePlan = Result<readonly (readonly string[])[], string>;

/**
 * The index's regular files the working tree has lost with the change unstaged:
 * deleted, or replaced by a symlink. The index, and so a commit and CI, still
 * carry their content, which the tools read from the disk and cannot see.
 */
export function unstagedLoss(reading: TrackedTreeReading): readonly string[] {
  return [...reading.goneFromWorkingTree].filter((file) => !reading.symlinks.has(file));
}

/** Why a check refuses the tracked files the working tree has lost, naming them and the remedy. */
export function lostFilesRefusal(lost: readonly string[]): string {
  return `these tracked files are deleted or retyped in the working tree with the change unstaged, so the index carries content this check cannot read: ${lost.join(', ')}. Stage the change or restore them.`;
}

/**
 * Plan a check's runs, unless it is over a file it cannot read. A check
 * covers every regular file the index names, each read as the working tree
 * holds it, as every leg of the gate reads the working tree; a named file with
 * nothing to read is refused by name rather than passed without it. A symlink
 * is neither checked nor refused: the tools read a link's target under its
 * real path. A repair proves nothing, so it plans its runs directly and skips
 * them.
 */
function planUnlessLost(lost: readonly string[], plan: () => GatePlan): GatePlan {
  return lost.length > 0 ? err(lostFilesRefusal(lost)) : plan();
}

/** Read the tracked tree, plan the gate's runs over it, and run them. */
async function runTrackedGate(
  edge: GateEdge,
  label: string,
  atOnce: number,
  plan: (reading: TrackedTreeReading) => GatePlan,
): Promise<number> {
  const { runtime, lines } = edge;
  const reading = readTrackedTreeResult(runtime);
  if (!reading.ok) {
    lines.failure(`repo-check ${label}: ${reading.error}; the gate checked nothing.`);
    return 1;
  }
  const runs = plan(reading.value);
  if (!runs.ok) {
    lines.failure(`repo-check ${label}: ${runs.error}`);
    return 1;
  }
  if (runs.value.length === 0) {
    lines.summary(`repo-check ${label}: no files`);
    return 0;
  }
  const statuses = await runUpTo(atOnce, edge, runs.value);
  failedRunLines(runs.value, statuses).forEach((line) => {
    lines.failure(`repo-check ${label}: ${line}`);
  });
  const given = runs.value.reduce((sum, args) => sum + filesOfRun(args).length, 0);
  lines.summary(`repo-check ${label}: gave ${given} files to ${runs.value.length} runs`);
  return combinedExitCode(statuses);
}

/** prettier over every tracked file (the root gate and its repair). */
export async function runPrettierTracked(
  mode: PrettierMode,
  runtime: RepoCheckRuntime = defaultRuntime,
  platform: NodeJS.Platform = process.platform,
  lines: GateLines = terminalLines,
): Promise<number> {
  const atOnce = mode === 'check' ? CHECKS_AT_ONCE : REPAIRS_AT_ONCE;
  return runTrackedGate({ runtime, lines }, 'prettier-tracked', atOnce, (reading) => {
    const runs = (): GatePlan => ok(trackedPrettierRuns(mode, reading, argvBudgetBytes(platform)));
    return mode === 'check' ? planUnlessLost(unstagedLoss(reading), runs) : runs();
  });
}

/**
 * markdownlint over every tracked Markdown file (the root gate and its repair),
 * refusing any path markdownlint-cli2 would read as a glob and skip.
 */
export async function runMarkdownlintTracked(
  mode: MarkdownlintMode,
  runtime: RepoCheckRuntime = defaultRuntime,
  platform: NodeJS.Platform = process.platform,
  lines: GateLines = terminalLines,
): Promise<number> {
  const atOnce = mode === 'check' ? CHECKS_AT_ONCE : REPAIRS_AT_ONCE;
  return runTrackedGate({ runtime, lines }, 'markdownlint-tracked', atOnce, (reading) => {
    const runs = (): GatePlan => {
      const globbed = globSignificantPaths(markdownOnly(trackedCheckFiles(reading)));
      return globbed.length > 0
        ? err(
            `markdownlint-cli2 reads each path as a glob, so these tracked files would be skipped, not linted: ${globbed.join(', ')}`,
          )
        : ok(trackedMarkdownlintRuns(mode, reading, argvBudgetBytes(platform)));
    };
    return mode === 'check' ? planUnlessLost(markdownOnly(unstagedLoss(reading)), runs) : runs();
  });
}
