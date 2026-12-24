/**
 * The real session files and the real processes, for `claude-sessions.ts`.
 *
 * @packageDocumentation
 */

import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { nonBlankString } from '../core/json-narrowing.js';
import { type ProcessTable, type SessionFolder } from './claude-sessions.js';

/** Long enough for a busy computer, and short enough not to hold up a redraw for long. */
const PS_TIMEOUT_MS = 1000;

/**
 * Where Claude Code keeps its session files: `sessions` in the folder that
 * `CLAUDE_CONFIG_DIR` names, or else in `.claude` in the user's home.
 *
 * @param env - Environment carrying an optional `CLAUDE_CONFIG_DIR`.
 * @param home - The user's home directory.
 */
export function resolveSessionsDir(
  env: { readonly CLAUDE_CONFIG_DIR?: string },
  home: string,
): string {
  return join(nonBlankString(env.CLAUDE_CONFIG_DIR) ?? join(home, '.claude'), 'sessions');
}

const SESSIONS_DIR = resolveSessionsDir(process.env, homedir());

/** The session files of the user who runs this. They are only ever read. */
export const SESSION_FOLDER: SessionFolder = {
  list: () => attempt(() => readdirSync(SESSIONS_DIR)),
  read: (fileName) => {
    const text = attempt(() => readFileSync(join(SESSIONS_DIR, fileName), 'utf8'));
    return !text.ok && hasCode(text.error, 'ENOENT') ? ok(undefined) : text;
  },
};

/** The processes of this computer. */
export const PROCESS_TABLE: ProcessTable = {
  isRunning: (pid) => {
    // Signal 0 sends nothing. A refusal (EPERM) still means that the process is there.
    const signal = attempt(() => process.kill(pid, 0));
    return signal.ok || !hasCode(signal.error, 'ESRCH');
  },
  startsOf: (pids) => {
    const local = printedStarts(pids, process.env);
    const utc = printedStarts(pids, { ...process.env, TZ: 'UTC' });
    if (!local.ok) {
      return local;
    }
    if (!utc.ok) {
      return utc;
    }
    return ok(new Map(pids.map((pid) => [pid, startsFor(pid, [local.value, utc.value])])));
  },
};

function startsFor(pid: number, tables: readonly ReadonlyMap<number, string>[]): readonly string[] {
  return tables.map((table) => table.get(pid)).filter((start) => start !== undefined);
}

/** Start times as `ps` prints them in English in the environment's time zone, by process id. */
function printedStarts(
  pids: readonly number[],
  env: NodeJS.ProcessEnv,
): Result<ReadonlyMap<number, string>, Error> {
  const ps = spawnSync('/bin/ps', ['-o', 'pid=', '-o', 'lstart=', '-p', pids.join(',')], {
    encoding: 'utf8',
    env: { ...env, LC_ALL: 'C' },
    timeout: PS_TIMEOUT_MS,
  });
  // `ps` exits 1 in silence when a process has ended, which is an answer. A
  // complaint is not one: it would read as if every process had ended.
  if (ps.error !== undefined || ps.status === null || ps.stderr.length > 0) {
    return err(ps.error ?? new Error(`ps gave no start times: ${ps.stderr.trim()}`));
  }
  const rows = ps.stdout.split('\n').filter((row) => row.trim().length > 0);
  return ok(new Map(rows.map((row) => pidAndStart(row.trim()))));
}

/** One row of `ps`, trimmed: the process id, a space, and the start time. */
function pidAndStart(row: string): readonly [number, string] {
  const gap = row.indexOf(' ');
  return [Number(row.slice(0, gap)), row.slice(gap)];
}

function attempt<T>(act: () => T): Result<T, Error> {
  try {
    return ok(act());
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error)));
  }
}

function hasCode(error: Error, code: string): boolean {
  return 'code' in error && error.code === code;
}
