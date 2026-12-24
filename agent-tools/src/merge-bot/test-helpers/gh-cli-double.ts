import { err, ok } from '@oaknational/result';

import { runMergeBotCli } from '../cli.js';
import type { GhRunner } from '../gh-run.js';
import type { MintConfig } from '../mint-for-config.js';
import type { PushMint } from '../push-mint.js';
import { EXPIRES_AT } from './push-cli-double.js';

/**
 * The doubles behind the `merge-bot gh` front-door tests: a mint and a gh
 * that record what they are given and answer constants, and `runGh`, the CLI
 * over both with its output streams captured. No process, no network, no IO.
 */

export const TOKEN = `ghs_${'x'.repeat(24)}`;
/** The private directory the store double answers. */
export const PRIVATE_DIR = '/private/gh-config-x1';
export const BODY_FILE = '/srv/body.md';

interface GhCall {
  readonly args: readonly string[];
  readonly env: Readonly<Record<string, string | undefined>>;
  /** What stands in the file gh was told to send, if this command wrote that file. */
  readonly body: string | undefined;
}

/** What a run varies besides argv. */
export interface GhRunOptions {
  readonly mint?: PushMint;
  /** The environment the command itself is started in. */
  readonly baseEnv?: Readonly<Record<string, string | undefined>>;
  /** What gh does; defaults to a silent success. */
  readonly gh?: GhRunner;
  /** What the caller's body file holds at each moment it is read. */
  readonly body?: () => string;
  /** Stands in for a disk that refuses a write. */
  readonly writeError?: Error;
}

export interface GhRun {
  readonly exit: number;
  readonly out: string;
  readonly err: string;
  /** Every start of gh, in order. */
  readonly calls: readonly GhCall[];
  /** Every mint asked for, in order. */
  readonly mints: readonly MintConfig[];
  /** The mode of every file written, in order. */
  readonly modes: readonly number[];
  /** The private directories removed. */
  readonly removed: readonly string[];
}

/** A mint that gives `token`, for the repository `repository` or, unnamed, the one asked for. */
export function mintOf(token: string, repository?: string): PushMint {
  return ({ owner, repoName }) =>
    Promise.resolve(
      ok({
        token,
        expiresAt: EXPIRES_AT,
        installationId: 5,
        repository: repository ?? `${owner}/${repoName}`,
      }),
    );
}

/** A mint for the tests of a refusal: one that is reached fails, with exit code 1. */
export const NO_MINT: PushMint = () =>
  Promise.resolve(err(new Error('a refused command reached the mint')));

const SILENT_SUCCESS: GhRunner = () => Promise.resolve(ok({ exitCode: 0, signal: null }));

const CONFIG = JSON.stringify({ appSlug: 'widget-bot', appId: '1', repo: 'acme/widgets' });

/** Run `merge-bot gh` over the doubles, in a clone whose repository is `acme/widgets`. */
export async function runGh(args: readonly string[], options: GhRunOptions = {}): Promise<GhRun> {
  const out: string[] = [];
  const errText: string[] = [];
  const calls: GhCall[] = [];
  const mints: MintConfig[] = [];
  const removed: string[] = [];
  const modes: number[] = [];
  const files = new Map<string, string>();
  const mint = options.mint ?? mintOf(TOKEN);
  const exit = await runMergeBotCli({
    args: ['gh', ...args],
    env: { HOME: '/test-home' },
    stdout: { write: (chunk: string) => out.push(chunk) > 0 },
    stderr: { write: (chunk: string) => errText.push(chunk) > 0 },
    mintImpl: (config) => {
      mints.push(config);
      return mint(config);
    },
    ghRunner: (ghArgs, env, output) => {
      const sent = ghArgs.find((arg) => arg.startsWith('--body-file='));
      calls.push({ args: ghArgs, env, body: files.get(sent?.slice(12) ?? '') });
      return (options.gh ?? SILENT_SUCCESS)(ghArgs, env, output);
    },
    tokenFiles: {
      mkdtemp: () => PRIVATE_DIR,
      writeFile: (path, content, mode) => {
        if (options.writeError !== undefined) {
          throw options.writeError;
        }
        files.set(path, content);
        modes.push(mode);
      },
      remove: (dir) => {
        removed.push(dir);
      },
    },
    readFileImpl: (path) =>
      path === BODY_FILE
        ? Promise.resolve(options.body?.() ?? 'The body.\n')
        : Promise.reject(new Error(`ENOENT: ${path}`)),
    baseEnv: options.baseEnv ?? { PATH: '/usr/bin', HOME: '/test-home' },
    readConfigFileImpl: () => CONFIG,
    repoRoot: '/srv/repo',
    runGitImpl: () => 'worktree /srv/repo\n',
  });
  return { exit, out: out.join(''), err: errText.join(''), calls, mints, modes, removed };
}
