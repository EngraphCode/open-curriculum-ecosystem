/**
 * The hooks that a Claude adapter registers for its own agent, in the form of Claude Code's settings,
 * and their one rendered form.
 *
 * @packageDocumentation
 */

import { typeSafeKeys } from '@oaknational/type-helpers';
import { stringify } from 'yaml';
import { z } from 'zod';

import { line } from './declaration-scalars.js';

/** One command that a hook runs, with the fields of it that the estate uses. */
const hookCommand = z
  .object({
    type: z.literal('command'),
    command: line,
    /** Seconds. */
    timeout: z.number().int().positive().optional(),
    /** Run in the background, and wake the session on exit code 2. */
    asyncRewake: z.boolean().optional(),
  })
  .strict();

const hookGroup = z
  .object({ matcher: line.optional(), hooks: z.array(hookCommand).min(1) })
  .strict();

/** The groups of hooks, by the name of the event that each runs on. */
export const hookFields = z.record(
  z.string().regex(/^[A-Z][A-Za-z]+$/u, 'the name of a hook event, such as Stop'),
  z.array(hookGroup).min(1),
);

export type HookFields = Readonly<z.infer<typeof hookFields>>;

/** The hooks of a base with those that are added, after its own where both name an event. */
export function joinedHooks(
  base: HookFields | undefined,
  added: HookFields | undefined,
): HookFields | undefined {
  if (base === undefined || added === undefined) {
    return base ?? added;
  }
  const events = [...new Set([...typeSafeKeys(base), ...typeSafeKeys(added)])];
  return Object.fromEntries(
    events.map((event) => [event, [...(base[event] ?? []), ...(added[event] ?? [])]]),
  );
}

/** The hooks as frontmatter lines, in the quote style that the estate's formatter keeps. */
export function hookLines(hooks: HookFields | undefined): readonly string[] {
  return hooks === undefined
    ? []
    : stringify({ hooks }, { lineWidth: 0, singleQuote: true }).trimEnd().split('\n');
}
