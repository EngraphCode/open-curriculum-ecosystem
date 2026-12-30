/**
 * One look of a check at the project: a fixed command, within the time that the looks have.
 *
 * @packageDocumentation
 */

import { err, type Result } from '@oaknational/result';

import type { CheckPorts, Environment } from './ports.js';

/** The longest that one command may take. */
const LOOK_LIMIT_MS = 30_000;

/** What the looks run their commands with. */
export interface LookContext extends Pick<CheckPorts, 'now' | 'run' | 'changedAt'> {
  readonly cwd: string;
  readonly environment: Environment;
  /** When the last look must have ended. */
  readonly endsAt: Date;
}

/** What a failed look did not show, and why. */
export function whyNot(what: string, looked: Result<unknown, string>): readonly string[] {
  return looked.ok ? [] : [`${what}: ${looked.error}`];
}

/** The lines of a text that are not empty. */
export function linesOf(text: string): readonly string[] {
  return text.split('\n').filter((line) => line !== '');
}

/** What git printed for a folder, or why there is nothing. */
export function git(
  folder: string,
  args: readonly string[],
  context: LookContext,
): Promise<Result<string, string>> {
  return look('git', ['-C', folder, ...args], context);
}

/** What a command printed, or why there is nothing. */
export function look(
  command: string,
  args: readonly string[],
  context: LookContext,
): Promise<Result<string, string>> {
  const left = context.endsAt.getTime() - context.now().getTime();
  if (left <= 0) {
    return Promise.resolve(err('the time for the looks was over'));
  }
  return context.run({
    command,
    args,
    cwd: context.cwd,
    environment: { ...context.environment, GIT_OPTIONAL_LOCKS: '0' },
    input: '',
    limitMs: Math.min(LOOK_LIMIT_MS, left),
  });
}
