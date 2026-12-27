/**
 * Reads the arguments that a workflow is started with, and refuses a run that lacks one.
 *
 * @packageDocumentation
 */

import type { HarnessAgentOptions } from '../../corpus-analysis/workflows/harness-types.js';

/**
 * The model and the effort of one type of agent: always given when a run is started. An `agentType`
 * replaces the kit's own definition, for a session that does not have it.
 */
export type Power = Pick<HarnessAgentOptions, 'model' | 'effort' | 'agentType'>;

const MODELS = ['haiku', 'sonnet', 'opus', 'fable'] as const;
const EFFORTS = ['low', 'medium', 'high'] as const;

/** One argument by its name. The harness may hand the whole over as an object or as JSON. */
function field(args: unknown, name: string): unknown {
  const value: unknown = typeof args === 'string' ? JSON.parse(args) : args;
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }
  const found: unknown = Object.getOwnPropertyDescriptor(value, name)?.value;
  return found;
}

export function textArg(args: unknown, name: string): string {
  const value = field(args, name);
  if (typeof value !== 'string' || value === '') {
    throw new TypeError(`the argument "${name}" must be given, as text`);
  }
  return value;
}

export function countArg(args: unknown, name: string, otherwise?: number): number {
  const value = field(args, name) ?? otherwise;
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new TypeError(`the argument "${name}" must be a whole number from 1`);
  }
  return value;
}

/** A list of texts; empty where the argument is left out. */
export function listArg(args: unknown, name: string): readonly string[] {
  const value = field(args, name) ?? [];
  if (!Array.isArray(value)) {
    throw new TypeError(`the argument "${name}" must be a list`);
  }
  return value.map(String);
}

export function powerArg(args: unknown, name: string): Power {
  const value = field(args, name);
  const model = MODELS.find((one) => one === field(value, 'model'));
  const effort = EFFORTS.find((one) => one === field(value, 'effort'));
  if (model === undefined || effort === undefined) {
    throw new TypeError(
      `the argument "${name}" must be {"model": one of ${MODELS.join(', ')}, "effort": one of ${EFFORTS.join(', ')}}`,
    );
  }
  const agentType = field(value, 'agentType');
  return typeof agentType === 'string' ? { model, effort, agentType } : { model, effort };
}

/** One of some words. */
export function choiceArg<T extends string>(
  args: unknown,
  name: string,
  words: readonly T[],
  otherwise: T,
): T {
  const value = field(args, name) ?? otherwise;
  const found = words.find((word) => word === value);
  if (found === undefined) {
    throw new TypeError(`the argument "${name}" must be one of ${words.join(', ')}`);
  }
  return found;
}

/** The names of numbered files: `s001`, `s002` and so on. */
export function numbered(prefix: string, count: number): readonly string[] {
  return Array.from({ length: count }, (_, i) => `${prefix}${String(i + 1).padStart(3, '0')}`);
}

/** The most agents that one workflow has at work at once. */
export const AT_ONCE = 12;
