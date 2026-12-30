/**
 * The log of the starts that the gate judged: what one line holds, and how the lines are read.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import type { AgentStart } from './index-of-files.js';

/** How many starts are kept when the log is cut. */
const STARTS_KEPT = 500;

/** How far the log may grow past that before it is cut, so that a start seldom has to write it whole. */
const GROWTH = 100;

const startSchema = z.object({
  at: z.iso.datetime(),
  type: z.string(),
  description: z.string(),
  named: z.string().nullable(),
  allowed: z.boolean(),
}) satisfies z.ZodType<AgentStart>;

/** One start as its line of the log, with the end of the line. */
export function startLine(start: AgentStart): string {
  return `${JSON.stringify(start)}\n`;
}

/**
 * The starts from a time on, in the order of the log.
 *
 * @param text - The log, or `undefined` where there is none.
 * @remarks A line that cannot be read is passed over.
 */
export function startsSince(text: string | undefined, since: Date): readonly AgentStart[] {
  return (text ?? '').split('\n').flatMap((line) => {
    const start = startSchema.safeParse(parseJsonLine(line));
    return start.success && Date.parse(start.data.at) >= since.getTime() ? [start.data] : [];
  });
}

/** The log cut to its newest starts, or `undefined` while it is not yet too long. */
export function cutLog(text: string): string | undefined {
  const lines = text.split('\n').filter((line) => line !== '');
  return lines.length > STARTS_KEPT + GROWTH
    ? `${lines.slice(-STARTS_KEPT).join('\n')}\n`
    : undefined;
}
