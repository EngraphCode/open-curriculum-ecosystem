/**
 * What the goal alignment check takes from the computer: files, the clock and commands.
 *
 * @packageDocumentation
 */

import { spawn } from 'node:child_process';
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname } from 'node:path';
import { setTimeout as setTimeoutPromise } from 'node:timers/promises';

import { err, ok, type Result } from '@oaknational/result';

import { errorCodeOf } from '../../core/error-code.js';
import { failureAsError } from '../../core/failure-as-error.js';
import { createProcessTable } from '../claude-sessions-io.js';
import type { CheckPorts, CommandCall } from './ports.js';
import type { WatchPorts } from './watch.js';

/** A lock that is older was left by a process that ended while it held it. */
const LOCK_LEFT_BEHIND_MS = 60_000;

/** How long a command that ran out of time may take to end by itself, before it is killed. */
const LAST_WORDS_MS = 5_000;

/** The real computer. A write that fails throws, so that no check runs that cannot be remembered. */
export const nodeCheckPorts: CheckPorts = {
  now: () => new Date(),
  readText,
  list,
  changedAt: (path) => statSync(path, { throwIfNoEntry: false })?.mtime,
  writeText: (path, text) => {
    mkdirSync(dirname(path), { recursive: true });
    const beside = `${path}.${process.pid}.tmp`;
    writeFileSync(beside, text, { mode: 0o600 });
    renameSync(beside, path);
  },
  remove: (path) => {
    rmSync(path, { force: true });
  },
  alone,
  run,
};

function readText(path: string): string | undefined {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
}

function list(folder: string): readonly string[] {
  try {
    return readdirSync(folder);
  } catch {
    return [];
  }
}

function alone(lock: string, act: () => void): void {
  mkdirSync(dirname(lock), { recursive: true });
  removeLockLeftBehind(lock);
  try {
    mkdirSync(lock);
  } catch (error) {
    if (errorCodeOf(failureAsError(error, 'alignment-check lock')) === 'EEXIST') {
      return;
    }
    throw error;
  }
  try {
    act();
  } finally {
    rmdirSync(lock);
  }
}

/** Remove an old lock. One that is dated ahead, by a clock that was set back, is as old. */
function removeLockLeftBehind(lock: string): void {
  const found = statSync(lock, { throwIfNoEntry: false });
  if (found !== undefined && Math.abs(Date.now() - found.mtimeMs) > LOCK_LEFT_BEHIND_MS) {
    rmSync(lock, { recursive: true, force: true });
  }
}

/**
 * Run a command by its name on `PATH`, with no shell between.
 *
 * @remarks
 * A command that runs out of time is asked to end, and killed where it does not. Both go to the one
 * process that was started here, by its handle. What it started itself may hold its output open, so
 * the answer waits for the end of the process and not of its output.
 */
function run(call: CommandCall): Promise<Result<string, string>> {
  return new Promise((resolve) => {
    const child = spawn(call.command, call.args, {
      cwd: call.cwd,
      env: { ...call.environment },
      stdio: ['pipe', 'pipe', 'ignore'],
    });
    const printed: Buffer[] = [];
    let kill: NodeJS.Timeout | undefined;
    const limit = setTimeout(() => {
      // Ended already: only something that it started still holds its output open.
      if (child.exitCode !== null || child.signalCode !== null) {
        settle(err(`${call.command} ran out of time`));
        return;
      }
      child.kill('SIGTERM');
      kill = setTimeout(() => child.kill('SIGKILL'), LAST_WORDS_MS);
    }, call.limitMs);
    const settle = (result: Result<string, string>): void => {
      clearTimeout(limit);
      clearTimeout(kill);
      child.stdout.destroy();
      resolve(result);
    };
    child.stdout.on('data', (chunk: Buffer) => printed.push(chunk));
    // A command that ends before it has read its input is judged by how it ended.
    child.stdin.on('error', () => undefined);
    child.stdin.end(call.input);
    child.on('error', (error) => {
      settle(err(`${call.command} could not run (${errorCodeOf(error) ?? error.name})`));
    });
    child.on('exit', () => {
      if (kill !== undefined) {
        settle(err(`${call.command} ran out of time`));
      }
    });
    child.on('close', (code, signal) => {
      settle(
        code === 0
          ? ok(Buffer.concat(printed).toString('utf8'))
          : err(`${call.command} ended with ${signal ?? String(code)}`),
      );
    });
  });
}

/** What the watch takes from the real computer. */
export function nodeWatchPorts(): WatchPorts {
  const processes = createProcessTable();
  const startOf = (pid: number): string | undefined => {
    const starts = processes.startsOf([pid]);
    return starts.ok ? starts.value.get(pid) : undefined;
  };
  return {
    ...nodeCheckPorts,
    sleep: (milliseconds) => setTimeoutPromise(milliseconds),
    self: { pid: process.pid, started: startOf(process.pid) ?? '' },
    isRunning: ({ pid, started }) => processes.isRunning(pid) && startOf(pid) === started,
  };
}
