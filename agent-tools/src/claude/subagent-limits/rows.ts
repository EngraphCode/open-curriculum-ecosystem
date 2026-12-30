/**
 * The rows of a Claude Code transcript that tell how a subagent's run went, parsed at the boundary.
 *
 * @remarks
 * The platform does not document the form of these rows, so a row in any other form is passed over. A
 * file that is being written may end in half a row, which is passed over too.
 *
 * A session's rows are many gigabytes at times, so of each only what is measured is kept: never the whole
 * input of a call or the text of an answer, and no string that was cut from a longer one, since such a
 * string keeps the longer one in memory.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import { ownString } from './own-string.js';

/** One call of a tool. */
export interface ToolCall {
  readonly id: string;
  readonly name: string;
  /** Its beginning, on one line, to show to whoever started the agent. */
  readonly shown: string;
  /** Whether its work goes on after it has answered. */
  readonly goesOn: boolean;
  /** Where it started an agent by a name, that name. */
  readonly agentName: string | undefined;
}

/** The answer to one call. */
export interface ToolAnswer {
  readonly callId: string;
  /** Whether it has the words by which the host takes an agent's report. */
  readonly saysTaken: boolean;
  /** The task that it says was stopped. */
  readonly stopped: string | undefined;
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

/** How much of a call is shown. */
const CALL_LENGTH = 120;

/** The tools whose work goes on after they have answered. */
const GOES_ON: ReadonlySet<string> = new Set(['Agent', 'Monitor']);

const TAKEN = '"success":true';

/** The first words of the answer to a call that stopped a task. */
export const STOPPED = 'Successfully stopped task';

const stoppedAnswer = z.object({ message: z.string().startsWith(STOPPED), task_id: z.string() });
const commandInput = z.object({ command: z.string() });
const backgroundInput = z.object({ run_in_background: z.literal(true) });
const namedInput = z.object({ name: z.string() });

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

/**
 * All that the host writes in an agent's transcript when a person interrupts it. A message that only
 * quotes these words has more in it.
 */
const interruptWords = z.enum([
  '[Request interrupted by user]',
  '[Request interrupted by user for tool use]',
]);
const interruptContent = z.union([
  interruptWords,
  z.tuple([z.object({ type: z.literal('text'), text: interruptWords })]),
]);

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

/**
 * Read what happened by one row of a transcript: `undefined` where it is in no known form, or is the
 * host's own row on an interrupt.
 *
 * @remarks
 * The host writes that row some milliseconds after its notice that the agent was killed. Taken for a
 * message, it would start the agent again, and the agent would count as running for ever.
 */
export function momentIn(row: unknown): Moment | undefined {
  const known = momentRow.safeParse(row).data;
  return known && momentOf(known);
}

function momentOf(row: z.output<typeof momentRow>): Moment | undefined {
  const at = row.timestamp;
  const { content } = row.message;
  if (row.type === 'assistant') {
    return { kind: 'turn', at, turn: row.message.id, calls: pick(content, useBlock).map(callOf) };
  }
  if (interruptContent.safeParse(content).success) {
    return undefined;
  }
  const answers = pick(content, resultBlock).map((block) =>
    answerOf(block.tool_use_id, textOf(block.content)),
  );
  return answers.length === 0 ? { kind: 'message', at } : { kind: 'answers', at, answers };
}

function callOf({ id, name, input }: z.output<typeof useBlock>): ToolCall {
  // A shell command as it stands, any other input as JSON.
  const text = commandInput.safeParse(input).data?.command ?? JSON.stringify(input);
  return {
    id,
    name,
    shown: ownString(`${name} ${text}`.replaceAll(/\s+/gu, ' ').slice(0, CALL_LENGTH)),
    goesOn: GOES_ON.has(name) || backgroundInput.safeParse(input).success,
    agentName: name === 'Agent' ? namedInput.safeParse(input).data?.name : undefined,
  };
}

function answerOf(callId: string, text: string): ToolAnswer {
  const stopped = text.includes(STOPPED)
    ? stoppedAnswer.safeParse(parseJsonLine(text)).data?.task_id
    : undefined;
  return { callId, saysTaken: text.includes(TAKEN), stopped };
}

/**
 * Read the notice that the host wrote in one row of a transcript, if it did.
 *
 * @remarks
 * Only the rows in which the host itself writes are read. An agent that prints a transcript has the
 * same words in a tool's answer, and they say nothing there.
 */
export function hostTextIn(row: unknown): HostText | undefined {
  const known = noticeRow.safeParse(row).data;
  const text = known && hostTextOf(known);
  return known === undefined || text === undefined ? undefined : { at: known.timestamp, text };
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
