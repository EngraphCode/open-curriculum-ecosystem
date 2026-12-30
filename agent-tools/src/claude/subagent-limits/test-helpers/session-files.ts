/**
 * The files of a session in memory, for the tests of the check on subagents.
 *
 * @packageDocumentation
 */

import type { LookPorts } from '../look.js';

/** The session's own transcript, and the folder of its subagents. */
export const SESSION = '/projects/work/s1.jsonl';
export const FOLDER = '/projects/work/s1/subagents';

/** A time of day, as a transcript has it. */
export const at = (clock: string): string => `2000-01-01T${clock}:00.000Z`;

/** A value that JSON can hold; a key without a value is left out. */
type Json = string | number | boolean | null | undefined | readonly Json[] | Row;

/** One row of a transcript. */
export interface Row {
  readonly [key: string]: Json;
}

/** A message that reached an agent. */
export const said = (clock: string, kind?: string): Row => ({
  type: 'user',
  timestamp: at(clock),
  origin: kind === undefined ? undefined : { kind },
  message: { content: 'some words' },
});

/** A turn in which one tool was called. */
export const called = (clock: string, turn: string, name: string, input: Row = {}): Row => ({
  type: 'assistant',
  timestamp: at(clock),
  message: { id: turn, content: [{ type: 'tool_use', id: `${turn}-${name}`, name, input }] },
});

/** The answer to a call. */
export const answered = (clock: string, call: string, text = 'done'): Row => ({
  type: 'user',
  timestamp: at(clock),
  message: {
    content: [{ type: 'tool_result', tool_use_id: call, content: [{ type: 'text', text }] }],
  },
});

/** A turn that called nothing, the last before a wait. */
export const endedTurn = (clock: string, turn: string): Row => ({
  type: 'assistant',
  timestamp: at(clock),
  message: { id: turn, stop_reason: 'end_turn', content: [{ type: 'text', text: 'I wait.' }] },
});

/** The host's notice about the agent a1. */
export const noticeText = (status: string, summary: string): string =>
  `<task-notification>\n<task-id>a1</task-id>\n<status>${status}</status>\n<summary>Agent "Job" ${summary}</summary>\n</task-notification>`;

/** That notice, in the transcript of whoever started the agent. */
export const notice = (clock: string, status: string, summary: string): Row => ({
  type: 'queue-operation',
  operation: 'enqueue',
  timestamp: at(clock),
  content: noticeText(status, summary),
});

/** The rows as the text of a file. */
export const lines = (rows: readonly Row[]): string =>
  rows.map((row) => JSON.stringify(row)).join('\n');

/** A computer that holds these files, at a time of day. Its lock may be held by another process. */
export function computerWith(
  files: Map<string, string>,
  clock: string,
  isLocked = false,
): LookPorts {
  return {
    now: () => new Date(at(clock)),
    readText: (path) => files.get(path),
    eachLine: (path, take) => {
      const text = files.get(path);
      text?.split('\n').forEach((line) => {
        take(line);
      });
      return text !== undefined;
    },
    list: (folder) =>
      [...files.keys()]
        .filter((path) => path.startsWith(`${folder}/`))
        .map((path) => path.slice(folder.length + 1)),
    writeText: (path, text) => {
      files.set(path, text);
    },
    alone: (_lock, act) => {
      if (!isLocked) {
        act();
      }
    },
  };
}
