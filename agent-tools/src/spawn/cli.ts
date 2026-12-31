import { err, isErr, ok, type Result } from '@oaknational/result';

import { resolveCoordinationHome } from '../collaboration-state/coordination-home.js';

import { formatSeatBrief } from './brief.js';
import { buildWorktree, type BuildWorktreeOptions } from './build.js';
import { parseSpawnArgs, usage, type ParsedSpawnArgs } from './cli-args.js';
import { formatSpawnResult } from './cli-output.js';
import {
  createSpawnWorktree,
  type CreateSpawnWorktreeOptions,
  type SpawnedWorktree,
} from './create.js';
import { judgeSpawnBranch, type JudgeBranch } from './judge-branch.js';
import { formatLaunchCommand } from './launch-command.js';

/**
 * CLI for `agent-tools spawn` (spawn-flow). Parses the lane slug, branch type, base
 * ref, and per-seat specifics, resolves the coordination home, creates a fresh
 * built sibling worktree, and emits its seat brief and launch command.
 * Argument parsing lives in `./cli-args`; brief rendering in `./brief`.
 */
export interface SpawnCliInput {
  readonly args: readonly string[];
  readonly cwd: string;
  readonly stdout?: Pick<NodeJS.WriteStream, 'write'>;
  readonly stderr?: Pick<NodeJS.WriteStream, 'write'>;
  /** Coordination-home resolver seam (defaults to {@link defaultResolveHome}). */
  readonly resolveHome?: (cwd: string) => Result<string, Error>;
  /** Whether the branch may be made (defaults to {@link judgeSpawnBranch}). */
  readonly judgeBranch?: JudgeBranch;
  /** Worktree-creation seam (defaults to {@link createSpawnWorktree}). */
  readonly createWorktree?: (options: CreateSpawnWorktreeOptions) => Result<SpawnedWorktree, Error>;
  /** Worktree-build seam (defaults to {@link buildWorktree}). */
  readonly build?: (options: BuildWorktreeOptions) => Result<void, Error>;
}

/**
 * Default coordination-home resolver: wraps {@link resolveCoordinationHome} (which
 * throws when cwd is outside a git working tree) into a Result at this single
 * library boundary, so no throw escapes into the spawn flow.
 */
function defaultResolveHome(cwd: string): Result<string, Error> {
  try {
    return ok(resolveCoordinationHome(cwd));
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error)));
  }
}

/** Resolve the home, and ask whether the branch may be made there; what is to be said of a yes goes to stderr. */
async function homeForBranch(
  input: SpawnCliInput,
  { type, slug }: ParsedSpawnArgs,
  stderr: Pick<NodeJS.WriteStream, 'write'>,
): Promise<Result<string, Error>> {
  const home = (input.resolveHome ?? defaultResolveHome)(input.cwd);
  if (isErr(home)) {
    return home;
  }
  const judged = await (input.judgeBranch ?? judgeSpawnBranch)(`${type}/${slug}`, home.value);
  if (isErr(judged)) {
    return judged;
  }
  if (judged.value !== undefined) {
    stderr.write(`${judged.value}\n`);
  }
  return home;
}

/** Resolve the home, create + prepare the worktree, and report it. Returns the exit code. */
async function executeSpawn(
  input: SpawnCliInput,
  parsed: ParsedSpawnArgs,
  stdout: Pick<NodeJS.WriteStream, 'write'>,
  stderr: Pick<NodeJS.WriteStream, 'write'>,
): Promise<number> {
  const create = input.createWorktree ?? createSpawnWorktree;

  const home = await homeForBranch(input, parsed, stderr);
  if (isErr(home)) {
    stderr.write(`${home.error.message}\n`);
    return 2;
  }

  const created = create({
    slug: parsed.slug,
    type: parsed.type,
    base: parsed.base,
    coordinationHome: home.value,
  });
  if (isErr(created)) {
    stderr.write(`${created.error.message}\n`);
    return 2;
  }

  const prepared = prepareWorktree(input, created.value);
  if (isErr(prepared)) {
    stderr.write(`${prepared.error.message}\n`);
    return 2;
  }

  stdout.write(formatSpawnResult(created.value));
  stdout.write(
    formatSeatBrief(created.value, {
      role: parsed.role,
      task: parsed.task,
      director: parsed.director,
    }),
  );
  stdout.write(formatLaunchCommand(created.value));
  return 0;
}

/**
 * Build the spawned worktree (1B), fresh or resumed: a resume is a build-retry
 * against an existing worktree.
 */
function prepareWorktree(input: SpawnCliInput, created: SpawnedWorktree): Result<void, Error> {
  const build = input.build ?? buildWorktree;
  return build({ worktreePath: created.worktreePath });
}

/** Execute the spawn CLI. Returns the process exit code (0 success, 2 on error). */
export async function runSpawnCli(input: SpawnCliInput): Promise<number> {
  const stdout = input.stdout ?? process.stdout;
  const stderr = input.stderr ?? process.stderr;

  const parsed = parseSpawnArgs(input.args);
  if (isErr(parsed)) {
    stderr.write(`${parsed.error.message}\n`);
    return 2;
  }
  if (parsed.value.help) {
    stdout.write(usage());
    return 0;
  }

  return executeSpawn(input, parsed.value, stdout, stderr);
}
