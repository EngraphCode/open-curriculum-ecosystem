/**
 * Saves the account's allowance figures for one session, where that session can
 * read them.
 *
 * @remarks
 * The statusline is the one place this repository's code receives the figures.
 * Each run that renders writes them to the session's own file: the windows with
 * a used share, their reset times where given, and the time of the save, and
 * nothing else from the payload. The write goes to a temporary file that is then
 * renamed, so a reader sees a whole file. The save never throws: a reader sees a
 * failing save as no file, or as a `written_at` that has stopped. The path and
 * the reading command are documented in the agent-tools README.
 *
 * @packageDocumentation
 */

import { mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

import { type StatuslineInputs } from './statusline-identity-input.js';

/** The seed form of the harness's session ids; it cannot name another directory. */
const SEED_FORM = /^[A-Za-z0-9_-]{1,128}$/;

/**
 * The directory of the sessions' allowance files, under the user's state home.
 *
 * @param env - Environment carrying an optional `XDG_STATE_HOME`.
 * @param home - The user's home directory.
 */
export function resolveAllowanceStateDir(
  env: { readonly XDG_STATE_HOME?: string },
  home: string,
): string {
  const stateHome = env.XDG_STATE_HOME ?? join(home, '.local', 'state');
  return join(stateHome, 'practice-statusline-allowance');
}

/** The allowance directory of this computer's user. */
export const ALLOWANCE_STATE_DIR = resolveAllowanceStateDir(process.env, homedir());

/**
 * The file of a session seed, or `undefined` for a seed outside the harness's
 * form. The seed is used unchanged, so two seeds never share a file.
 */
export function allowancePath(baseDir: string, seed: string): string | undefined {
  return SEED_FORM.test(seed) ? join(baseDir, `${seed}.json`) : undefined;
}

/** The filesystem surface the save needs, injected for tests (ADR-078). */
export interface AllowanceFs {
  mkdirSync(path: string, options: { recursive: true; mode: number }): void;
  writeFileSync(path: string, data: string, options: { encoding: 'utf8'; mode: number }): void;
  renameSync(from: string, to: string): void;
}

const defaultAllowanceFs: AllowanceFs = { mkdirSync, writeFileSync, renameSync };

/** A window as saved, or `undefined` when the payload gives no used share. */
function savedWindow(usedPercentage: number | undefined, resetsAt: number | undefined) {
  return usedPercentage === undefined
    ? undefined
    : { used_percentage: usedPercentage, resets_at: resetsAt };
}

/**
 * Save the allowance figures of one rendering run to its session's file.
 *
 * @remarks
 * Saves nothing when no window has a used share, or the seed is absent or
 * outside the harness's form. Never throws.
 *
 * @param inputs - The parsed payload of this run.
 * @param nowIso - The time of the save.
 * @param baseDir - The directory of the sessions' files.
 * @param fs - Filesystem surface (defaults to real `node:fs`; injected in tests).
 */
export function saveAllowance(
  inputs: StatuslineInputs,
  nowIso: string,
  baseDir: string,
  fs: AllowanceFs = defaultAllowanceFs,
): void {
  const path = inputs.seed === undefined ? undefined : allowancePath(baseDir, inputs.seed);
  const fiveHour = savedWindow(inputs.fiveHourPercentage, inputs.fiveHourResetsAt);
  const sevenDay = savedWindow(inputs.sevenDayPercentage, inputs.sevenDayResetsAt);
  if (path === undefined || (fiveHour === undefined && sevenDay === undefined)) {
    return;
  }
  const record = { rate_limits: { five_hour: fiveHour, seven_day: sevenDay }, written_at: nowIso };
  try {
    // Owner-only modes, as the frame counters have.
    fs.mkdirSync(baseDir, { recursive: true, mode: 0o700 });
    fs.writeFileSync(`${path}.tmp`, JSON.stringify(record), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(`${path}.tmp`, path);
  } catch {
    // A failed save changes nothing a reader trusts: the old `written_at` stands.
  }
}
