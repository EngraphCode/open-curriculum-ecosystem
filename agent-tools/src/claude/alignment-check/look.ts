/**
 * One look of a check at the project: a fixed command, within the time that the looks have.
 *
 * @packageDocumentation
 */

import { err, type Result } from '@oaknational/result';

import type { CheckInput, CheckPorts, Environment } from './ports.js';
import { LOOKS_LIMIT_MS } from './schedule.js';

/** The longest that one command may take. */
const LOOK_LIMIT_MS = 30_000;

/** How many commands of a long row run beside each other. */
const AT_A_TIME = 8;

/** What a command is run with. */
export interface CommandContext extends Pick<CheckPorts, 'now' | 'run'> {
  readonly cwd: string;
  readonly environment: Environment;
  /** When the last command must have ended. */
  readonly endsAt: Date;
}

/** What the looks take from the computer. */
export interface LookContext extends CommandContext, Pick<CheckPorts, 'changedAt'> {}

/** What the looks of one check, or of one count, that began at a time run their commands with. */
export function lookContext(
  { checkout, environment }: CheckInput,
  beganAt: Date,
  { now, run, changedAt }: Pick<CheckPorts, 'now' | 'run' | 'changedAt'>,
): LookContext {
  const endsAt = new Date(beganAt.getTime() + LOOKS_LIMIT_MS);
  return { now, run, changedAt, cwd: checkout, environment, endsAt };
}

/** What a failed look did not show, and why. */
export function whyNot(what: string, looked: Result<unknown, string>): readonly string[] {
  return looked.ok ? [] : [`${what}: ${looked.error}`];
}

/** The lines of a text that are not empty. */
export function linesOf(text: string): readonly string[] {
  return text.split('\n').filter((line) => line !== '');
}

/** Do the same for each of many, a few beside each other; the answers stand in the order of the items. */
export async function fewAtATime<Item, Answer>(
  items: readonly Item[],
  act: (item: Item) => Promise<Answer>,
): Promise<readonly Answer[]> {
  const answers: Answer[] = [];
  const waiting = items.entries();
  const workThrough = async (): Promise<void> => {
    for (const [index, item] of waiting) {
      answers[index] = await act(item);
    }
  };
  await Promise.all(Array.from({ length: AT_A_TIME }, workThrough));
  return answers;
}

/** What git printed for a folder, or why there is nothing. */
export function git(
  folder: string,
  args: readonly string[],
  context: CommandContext,
): Promise<Result<string, string>> {
  return look('git', ['-C', folder, ...args], context);
}

/** Bring what a clone knows of its repository on GitHub up to date. */
export function fetchOrigin(folder: string, context: LookContext): Promise<Result<string, string>> {
  return git(folder, ['fetch', '--quiet', 'origin'], context);
}

/** What a command printed, or why there is nothing. */
export function look(
  command: string,
  args: readonly string[],
  context: CommandContext,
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
