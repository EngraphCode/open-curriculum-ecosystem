import { type ChildProcess, spawn } from 'node:child_process';

import { err, ok, type Result } from '@oaknational/result';

import type { CommandCall } from '../claude/alignment-check/ports.js';
import { errorCodeOf } from '../core/error-code.js';

/**
 * Run a command for the guard, which answers within seconds or blocks the call.
 *
 * @packageDocumentation
 */

/** Stop a command and all that it started, such as git's `ssh`, at once. */
function stopWithChildren(child: ChildProcess): void {
  if (child.pid === undefined) {
    return;
  }
  try {
    process.kill(-child.pid, 'SIGKILL');
  } catch {
    // No such group: the command has ended, or this system has none, and then only the command can be stopped.
    child.kill('SIGKILL');
  }
}

/**
 * What a command printed, or in a few words why it failed.
 *
 * @remarks
 * The command leads a group and a session of its own. So at its limit everything that it started is
 * stopped with it, and nothing in it can ask a question on the terminal. It gets no input.
 */
export function runInTime(call: CommandCall): Promise<Result<string, string>> {
  return new Promise((resolve) => {
    const child = spawn(call.command, call.args, {
      cwd: call.cwd,
      env: { ...call.environment },
      stdio: ['ignore', 'pipe', 'ignore'],
      detached: true,
    });
    const printed: Buffer[] = [];
    const settle = (result: Result<string, string>): void => {
      clearTimeout(limit);
      child.stdout.destroy();
      resolve(result);
    };
    const limit = setTimeout(() => {
      stopWithChildren(child);
      settle(err(`${call.command} ran out of time`));
    }, call.limitMs);
    child.stdout.on('data', (chunk: Buffer) => printed.push(chunk));
    child.on('error', (error) => {
      settle(err(`${call.command} could not run (${errorCodeOf(error) ?? error.name})`));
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
