/**
 * The tool calls in a message of a transcript, and the size of what they gave back.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

/** A tool call, with the one field of its input that a count needs. */
export interface ToolCall {
  readonly id: string;
  readonly name: string;
  /** The file, for `Read`, `Edit` and `Write`. */
  readonly path: string | undefined;
  /** The command, for `Bash`. It is searched and never printed. */
  readonly command: string | undefined;
}

/** What a tool call gave back, where it did not fail. */
export interface ToolResult {
  /** The id of its call. */
  readonly id: string;
  /** The size of its text, in Unicode code points. */
  readonly characters: number;
}

const FILE_TOOLS: ReadonlySet<string> = new Set(['Read', 'Edit', 'Write']);

const text = z.string().optional().catch(undefined);

const toolUse = z
  .object({
    type: z.literal('tool_use'),
    id: z.string(),
    name: z.string(),
    input: z.object({ file_path: text, command: text }).catch({}),
  })
  .transform(({ id, name, input }): ToolCall => ({
    id,
    name,
    path: FILE_TOOLS.has(name) ? input.file_path : undefined,
    command: name === 'Bash' ? input.command : undefined,
  }));

const given = z.union([z.string(), z.array(z.object({ text }))]).optional();

const toolResult = z.object({
  type: z.literal('tool_result'),
  tool_use_id: z.string(),
  is_error: z.boolean().nullish(),
  content: given,
});

/** The size of a text, in Unicode code points. */
export const sizeOf = (some: string): number => [...some].length;

function charactersOf(content: z.output<typeof given>): number {
  const texts = typeof content === 'string' ? [content] : (content ?? []).map((part) => part.text);
  return texts.reduce((sum, some) => sum + sizeOf(some ?? ''), 0);
}

const blocksOf = (content: unknown): readonly unknown[] => (Array.isArray(content) ? content : []);

/** The tool calls in the content of a message. */
export const toolCallsIn = (content: unknown): readonly ToolCall[] =>
  blocksOf(content).flatMap((block) => toolUse.safeParse(block).data ?? []);

/** What tool calls gave back, in the content of a message. One that failed is left out. */
export const toolResultsIn = (content: unknown): readonly ToolResult[] =>
  blocksOf(content)
    .flatMap((block) => toolResult.safeParse(block).data ?? [])
    .filter((result) => result.is_error !== true)
    .map((result) => ({ id: result.tool_use_id, characters: charactersOf(result.content) }));
