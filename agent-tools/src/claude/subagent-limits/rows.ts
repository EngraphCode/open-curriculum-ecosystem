/**
 * The rows of a Claude Code transcript that tell how a subagent's run went, parsed at the boundary.
 *
 * @remarks
 * The platform does not document the form of these rows, so a row in any other form is passed over. A
 * file that is being written may end in half a row, which is passed over too.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';

/** One call of a tool. */
export interface ToolCall {
  readonly id: string;
  readonly name: string;
  readonly input: unknown;
}

/** The answer to one call. */
export interface ToolAnswer {
  readonly callId: string;
  readonly text: string;
}

/** Something that happened in an agent's run, at a time in Unix milliseconds. */
export type Moment =
  | {
      readonly kind: 'turn';
      readonly at: number;
      readonly turn: string;
      readonly calls: readonly ToolCall[];
    }
  | { readonly kind: 'answers'; readonly at: number; readonly answers: readonly ToolAnswer[] }
  | { readonly kind: 'message'; readonly at: number };

/** The text of one notice from the host, with its time in Unix milliseconds. */
export interface HostText {
  readonly at: number;
  readonly text: string;
}

const time = z.iso.datetime().transform((text) => Date.parse(text));

const textBlock = z.object({ type: z.literal('text'), text: z.string() });
const useBlock = z.object({
  type: z.literal('tool_use'),
  id: z.string(),
  name: z.string(),
  input: z.unknown(),
});
const resultBlock = z.object({
  type: z.literal('tool_result'),
  tool_use_id: z.string(),
  content: z.unknown(),
});

const blocks = z.array(z.unknown());

const assistantRow = z.object({
  type: z.literal('assistant'),
  timestamp: time,
  message: z.object({ id: z.string(), content: blocks }),
});

const userRow = z.object({
  type: z.literal('user'),
  timestamp: time,
  origin: z.object({ kind: z.string() }).optional().catch(undefined),
  message: z.object({ content: z.union([z.string(), blocks]) }),
});

const momentRow = z.discriminatedUnion('type', [assistantRow, userRow]);

const noticeRow = z.discriminatedUnion('type', [
  userRow,
  z.object({ type: z.literal('queue-operation'), timestamp: time, content: z.string() }),
  z.object({
    type: z.literal('attachment'),
    timestamp: time,
    attachment: z.object({ prompt: z.string() }),
  }),
]);

/** Read what happened in an agent's run, in the order of its transcript. */
export function momentsOf(transcript: string): readonly Moment[] {
  return transcript.split('\n').flatMap((line) => {
    const row = momentRow.safeParse(parseJsonLine(line)).data;
    return row === undefined ? [] : [momentOf(row)];
  });
}

function momentOf(row: z.output<typeof momentRow>): Moment {
  const at = row.timestamp;
  const { content } = row.message;
  if (row.type === 'assistant') {
    return { kind: 'turn', at, turn: row.message.id, calls: pick(content, useBlock) };
  }
  const answers = pick(content, resultBlock).map((block) => ({
    callId: block.tool_use_id,
    text: textOf(block.content),
  }));
  return answers.length === 0 ? { kind: 'message', at } : { kind: 'answers', at, answers };
}

/**
 * Read the notices that the host wrote into a transcript.
 *
 * @remarks
 * Only the rows in which the host itself writes are read. An agent that prints a transcript has the
 * same words in a tool's answer, and they say nothing there.
 */
export function hostTextsOf(transcript: string): readonly HostText[] {
  return transcript.split('\n').flatMap((line) => {
    // A main transcript is long, and few of its rows hold a notice.
    if (!line.includes('<task-notification>')) {
      return [];
    }
    const row = noticeRow.safeParse(parseJsonLine(line)).data;
    const text = row === undefined ? undefined : hostTextOf(row);
    return row === undefined || text === undefined ? [] : [{ at: row.timestamp, text }];
  });
}

function hostTextOf(row: z.output<typeof noticeRow>): string | undefined {
  if (row.type === 'user') {
    return row.origin?.kind === 'task-notification' ? textOf(row.message.content) : undefined;
  }
  return row.type === 'attachment' ? row.attachment.prompt : row.content;
}

function textOf(content: unknown): string {
  return typeof content === 'string'
    ? content
    : pick(content, textBlock)
        .map(({ text }) => text)
        .join('\n');
}

/** The blocks of one form, of content that may hold others. */
function pick<Block>(content: unknown, form: z.ZodType<Block>): readonly Block[] {
  return (blocks.safeParse(content).data ?? []).flatMap((block) => {
    const read = form.safeParse(block);
    return read.success ? [read.data] : [];
  });
}
