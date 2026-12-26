/**
 * The session files and the processes of a real computer, for `claude-sessions.ts`.
 *
 * @remarks
 * Nothing here reads the environment: the adapter that composes the statusline
 * does, and passes in what is needed.
 *
 * @packageDocumentation
 */

import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { attempt } from '../core/attempt.js';
import { nonBlankString } from '../core/json-narrowing.js';
import { type ProcessTable, type SessionFolder } from './claude-sessions.js';

/** The time limit of `ps` unless its caller gives another: long enough for a busy computer. */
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

/** The two readings of a file system that are needed; each throws as `node:fs` does. */
export interface FileReads {
  readonly namesIn: (dir: string) => readonly string[];
  readonly textOf: (path: string) => string;
}

const NODE_FILE_READS: FileReads = {
  namesIn: (dir) => readdirSync(dir),
  textOf: (path) => readFileSync(path, 'utf8'),
};

/** The session files in `dir`. They are only ever read. */
export function createSessionFolder(
  dir: string,
  files: FileReads = NODE_FILE_READS,
): SessionFolder {
  return {
    list: () => attempt(() => files.namesIn(dir)),
    read: (fileName) => {
      const text = attempt(() => files.textOf(join(dir, fileName)));
      return !text.ok && hasCode(text.error, 'ENOENT') ? ok(undefined) : text;
    },
  };
}

/** What a finished run of `ps` left behind. */
export interface PsRun {
  /** Why it could not be run, or was stopped. */
  readonly error?: Error;
  /** `null` when a signal ended it. */
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/** The two questions put to the operating system. */
export interface ProcessCalls {
  /** Whether a signal could be sent to a process. Sends none; throws as `process.kill` does. */
  readonly probe: (pid: number) => void;
  readonly ps: (args: readonly string[]) => PsRun;
}

/** The questions as Node puts them. A `ps` that does not end within `limit` milliseconds is stopped. */
export function nodeProcessCalls(limit = PS_TIMEOUT_MS): ProcessCalls {
  return {
    probe: (pid) => {
      process.kill(pid, 0);
    },
    ps: (args) =>
      spawnSync('/bin/ps', args, {
        encoding: 'utf8',
        env: { LC_ALL: 'C', TZ: 'UTC' },
        timeout: limit,
      }),
  };
}

/** The processes of this computer. */
export function createProcessTable(calls: ProcessCalls = nodeProcessCalls()): ProcessTable {
  return {
    isRunning: (pid) => {
      const probe = attempt(() => {
        calls.probe(pid);
      });
      // Any refusal but "no such process", such as EPERM, means that it is there.
      return probe.ok || !hasCode(probe.error, 'ESRCH');
    },
    startsOf: (pids) =>
      printedStarts(calls.ps(['-o', 'pid=', '-o', 'lstart=', '-p', pids.join(',')])),
  };
}

/**
 * `ps` exits 1 in silence when a process has ended, which is an answer. A
 * complaint is not one: it would read as if every process had ended.
 */
function printedStarts(ps: PsRun): Result<ReadonlyMap<number, string>, Error> {
  if (ps.error !== undefined || ps.status === null || ps.stderr.length > 0) {
    return err(ps.error ?? new Error(`ps gave no start times: ${ps.stderr.trim()}`));
  }
  const rows = ps.stdout.split('\n').filter((row) => row.trim().length > 0);
  return ok(new Map(rows.map((row) => pidAndStart(row.trim()))));
}

/** One row of `ps`, trimmed: the process id, a space, and the start time. */
function pidAndStart(row: string): readonly [number, string] {
  const gap = row.indexOf(' ');
  return [Number(row.slice(0, gap)), row.slice(gap).trim()];
}

function hasCode(error: Error, code: string): boolean {
  return 'code' in error && error.code === code;
}
