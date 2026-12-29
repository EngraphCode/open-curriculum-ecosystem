/**
 * Made-up transcripts of a session, and the command run on them in memory.
 *
 * @packageDocumentation
 */

import { typeSafeEntries } from '@oaknational/type-helpers';

import type { JsonObject } from '../../core/json.js';
import type { CommandResult } from '../../plans/command-result.js';
import { harness } from '../../skill-use/test-helpers/in-memory-seams.js';
import { runSessionCost } from '../command.js';

export const PROJECT = '/invented/projects/alpha';
export const SESSION = '00000000-0000-4000-8000-000000000001';
export const EARLIER = '00000000-0000-4000-8000-000000000002';
export const SUBAGENTS = `${SESSION}/subagents`;
export const PRIVATE = 'PRIVATE WORDS';
export const M = 1_000_000;

export const at = (minute: string): string => `2027-01-04T10:${minute}:00.000Z`;

/** Usage in the order input, write of an hour, write of five minutes, read, output. */
export const usage = ([input, hour, five, read, output]: readonly number[]): JsonObject => ({
  input_tokens: input,
  cache_creation: { ephemeral_1h_input_tokens: hour, ephemeral_5m_input_tokens: five },
  cache_read_input_tokens: read,
  output_tokens: output,
});

export const call = (
  id: string,
  minute: string,
  used: JsonObject | undefined,
  over: JsonObject = {},
): JsonObject => ({
  type: 'assistant',
  uuid: `row-${id}-${minute}`,
  requestId: `request-${id}`,
  timestamp: at(minute),
  message: { id, model: 'claude-opus-5-6', usage: used, content: PRIVATE, ...over },
});
/** A call of 4 dollars. */
export const four = (id: string, minute: string): JsonObject =>
  call(id, minute, usage([M, 0, 0, 0, 0]));
/** A session's word on the others that it comes from. */
export const derived = (...sessions: (readonly [string, string])[]): JsonObject => ({
  type: 'derived-from',
  sessions: sessions.map(([id, via]) => ({ id, via })),
});
export const user = (id: string, minute: string, content: JsonObject[string]): JsonObject => ({
  type: 'user',
  uuid: `user-${id}`,
  timestamp: at(minute),
  message: { content },
});
export const cut = (id: string, minute: string): JsonObject => ({
  type: 'system',
  subtype: 'compact_boundary',
  uuid: `cut-${id}`,
  timestamp: at(minute),
});

/** A compaction call: what was sent, a step between, and what came. */
export const compaction = (
  id: string,
  minute: string,
  runs: JsonObject[],
  used?: JsonObject,
): JsonObject[] => [
  {
    uuid: `sent-${id}`,
    timestamp: at(minute),
    attachment: { sent: { model: 'claude-opus-5-6', from: { runs }, text: PRIVATE } },
  },
  { uuid: `step-${id}`, parentUuid: `sent-${id}`, timestamp: at(minute) },
  {
    uuid: `came-${id}`,
    parentUuid: `step-${id}`,
    timestamp: at(minute),
    attachment: { came: { requestId: `request-${id}`, usage: used } },
  },
];

export const lines = (rows: readonly JsonObject[]): string =>
  rows.map((row) => `${JSON.stringify(row)}\n`).join('');

export async function runFor(
  session: string,
  files: Record<string, string>,
  ...flags: string[]
): Promise<CommandResult> {
  const seed = typeSafeEntries(files).map(([file, text]): [string, string] => [
    `${PROJECT}/${file}`,
    text,
  ]);
  const argv = [session, '--project', PROJECT, ...flags];
  return runSessionCost({ argv, fs: harness(seed).fs });
}

export const run = async (
  files: Record<string, string>,
  ...flags: string[]
): Promise<CommandResult> => runFor(SESSION, files, ...flags);

export const sumOf = async (files: Record<string, string>, ...flags: string[]): Promise<string> =>
  (await run(files, ...flags)).output.find((line) => line.startsWith('Sum: ')) ?? 'no sum';
