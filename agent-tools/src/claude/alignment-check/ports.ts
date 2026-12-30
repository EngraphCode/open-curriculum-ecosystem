/**
 * What the goal alignment check is given: its input, and what it takes from the computer.
 *
 * @packageDocumentation
 */

import type { Result } from '@oaknational/result';

import type { ProjectReads } from './clones.js';

/** The variables that a process is started with. */
export type Environment = Readonly<Record<string, string | undefined>>;

/** One command to run to its end. */
export interface CommandCall {
  readonly command: string;
  readonly args: readonly string[];
  readonly cwd: string;
  readonly environment: Environment;
  readonly input: string;
  readonly limitMs: number;
}

/** What the check takes from the computer. */
export interface CheckPorts extends ProjectReads {
  readonly now: () => Date;
  /** When a file or a folder was last changed; `undefined` where there is none. */
  readonly changedAt: (path: string) => Date | undefined;
  /** Write a whole file, and the folders above it. */
  readonly writeText: (path: string, text: string) => void;
  readonly remove: (path: string) => void;
  /** Do something that no second process may do at the same time; nothing where one is at it. */
  readonly alone: (lock: string, act: () => void) => void;
  /** Run a command: what it printed, or in plain words why it failed. */
  readonly run: (call: CommandCall) => Promise<Result<string, string>>;
}

/** What a check is started with. */
export interface CheckInput {
  readonly environment: Environment;
  /** The whole path of the checkout that the session runs in. */
  readonly checkout: string;
}
