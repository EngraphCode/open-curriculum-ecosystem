import { join } from 'node:path';

import { ok, type Result } from '@oaknational/result';

import { headsOnGitHub } from '../claude/alignment-check/github-now.js';
import { type CommandContext, git, linesOf } from '../claude/alignment-check/look.js';
import type { CheckPorts, Environment } from '../claude/alignment-check/ports.js';
import { parseSettings, SETTINGS_FILE } from '../claude/alignment-check/settings.js';
import { headsInClone, unpushedBranches } from '../claude/alignment-check/unpushed.js';

import { primaryCheckoutAt } from './primary-checkout.js';
import { diskRepositoryProbe } from './repository-probe.js';
import { runInTime } from './run-in-time.js';
import type { UnpushedBranchesRule } from './types.js';

/**
 * What the guard asks a clone about its branches: their names, and which of them
 * GitHub does not hold whole, by the count of the goal check and under its limit.
 *
 * @packageDocumentation
 */

/** The unpushed branches of a clone. */
export interface Unpushed {
  readonly names: readonly string[];
  /** How many heads on GitHub the clone lacks, which the count leaves out. */
  readonly leftOut: number;
}

/** Why a new branch is refused: what is unpushed, over which limit, and the policy's words. */
export interface OverLimit {
  readonly unpushed: Unpushed;
  readonly limit: number;
  readonly rule: UnpushedBranchesRule;
}

/** The questions about the branches of the clone that holds a folder; a failure says why in a few words. */
export interface CloneBranches {
  /** The names of the clone's own branches. */
  readonly names: (folder: string) => Promise<Result<readonly string[], string>>;
  readonly unpushed: (folder: string) => Promise<Result<Unpushed, string>>;
  /** How many unpushed branches a clone may have while another is made. */
  readonly limit: () => number;
}

/** What the questions take from the computer. */
interface BranchPorts extends Pick<CheckPorts, 'now' | 'run'> {
  /** The checkout of the guard, where git is started from. */
  readonly checkout: string;
  readonly environment: Environment;
  /** The text of the goal check's settings, where it can be read. */
  readonly settings: () => string | undefined;
}

/** How long all the questions of one command line may take, within the 5 seconds that the hook has. */
const BUDGET_MS = 3_000;

/** With these, git and what it starts ask nobody for a password, and fetch no object by themselves. */
const ASKS_NOBODY: Environment = {
  GIT_TERMINAL_PROMPT: '0',
  GIT_ASKPASS: '',
  SSH_ASKPASS_REQUIRE: 'never',
  GCM_INTERACTIVE: 'never',
  GIT_NO_LAZY_FETCH: '1',
};

/** The branches of clones as git and GitHub tell them; the time begins to run at the first question. */
export function cloneBranchesOf(ports: BranchPorts): CloneBranches {
  const { checkout, environment, settings, now, run } = ports;
  let begun: CommandContext | undefined;
  const context = (): CommandContext => {
    begun ??= {
      now,
      run,
      cwd: checkout,
      environment: { ...environment, ...ASKS_NOBODY },
      endsAt: new Date(now().getTime() + BUDGET_MS),
    };
    return begun;
  };
  return {
    names: async (folder) => {
      const args = ['for-each-ref', '--format=%(refname:lstrip=2)', 'refs/heads'];
      const printed = await git(folder, args, context());
      return printed.ok ? ok(linesOf(printed.value)) : printed;
    },
    unpushed: async (folder) => {
      const heads = await headsOnGitHub(folder, context());
      const held = heads.ok ? await headsInClone(folder, heads.value, context()) : heads;
      if (!held.ok) {
        return held;
      }
      const names = await unpushedBranches(folder, held.value.heads, context());
      return names.ok ? ok({ names: names.value, leftOut: held.value.leftOut }) : names;
    },
    limit: () => {
      const read = parseSettings(settings());
      return read.ok ? read.value.coordinators : 1;
    },
  };
}

/** The same on this computer. The settings are those of the primary checkout, since a worktree has none. */
export function diskCloneBranches(checkout: string, environment: Environment): CloneBranches {
  return cloneBranchesOf({
    checkout,
    environment,
    now: () => new Date(),
    run: runInTime,
    settings: () => {
      const primary = primaryCheckoutAt(checkout, diskRepositoryProbe);
      const read = diskRepositoryProbe.readText(join(primary ?? checkout, SETTINGS_FILE));
      return read.kind === 'text' ? read.text : undefined;
    },
  });
}
