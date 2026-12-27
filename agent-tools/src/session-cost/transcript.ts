/**
 * One transcript of the platform: the named fields that a count needs.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { errorCodeOf } from '../core/error-code.js';
import { parseJsonLine } from '../core/parse-json-line.js';
import type { SkillUseFileSystem } from '../skill-use/file-system.js';
import { toolCallsIn, toolResultsIn, type ToolCall, type ToolResult } from './tool-calls.js';
import { platformName, time, usage, usedBy, type Used } from './usage.js';

interface Placed {
  readonly uuid: string;
  readonly at: string;
  /** The session that wrote the row, where it says so. */
  readonly session: string | undefined;
}

/** A row that a count needs. */
export type Row =
  // A row of a model call. A call can be several rows, all with its key.
  | (Placed & {
      readonly kind: 'call';
      readonly key: string;
      /** None where the row gives no usage. */
      readonly used: Used | undefined;
      readonly tools: readonly ToolCall[];
    })
  | (Placed & {
      readonly kind: 'user';
      readonly isMeta: boolean;
      /** Its text, which is searched and never printed. */
      readonly text: string;
      readonly results: readonly ToolResult[];
      /** The agent whose start or end it tells of. A teammate, which is a session, is none. */
      readonly agent: string | undefined;
    })
  | (Placed & { readonly kind: 'cut' })
  // The sessions that this one comes from; none where the row cannot be read.
  | { readonly kind: 'derived'; readonly origins: readonly Origin[] | undefined }
  | { readonly kind: 'other' };

/** Whether a row can be an agent's brief, which is the first such row of its file. */
export const isBrief = (row: Row): row is Extract<Row, { kind: 'user' }> =>
  row.kind === 'user' && !row.isMeta;

const OTHER: Row = { kind: 'other' };

const placed = { uuid: z.string(), timestamp: time, sessionId: platformName.nullish() };

const placeOf = (row: z.output<z.ZodObject<typeof placed>>): Placed => ({
  uuid: row.uuid,
  at: row.timestamp,
  session: row.sessionId ?? undefined,
});

const assistantRow = z
  .object({
    ...placed,
    requestId: z.string().nullish(),
    message: z.object({
      id: z.string(),
      model: platformName,
      usage: usage.nullish(),
      content: z.unknown().optional(),
    }),
  })
  .transform((row): Row => {
    const { id, model, usage: given } = row.message;
    return model === '<synthetic>'
      ? OTHER
      : {
          kind: 'call',
          ...placeOf(row),
          key: `${id} ${row.requestId ?? ''}`,
          used: usedBy(model, given),
          tools: toolCallsIn(row.message.content),
        };
  });

const blocks = z.array(z.looseObject({ type: z.string(), text: z.string().optional() }));

const userRow = z
  .object({
    ...placed,
    isMeta: z.boolean().nullish(),
    message: z.object({ content: z.union([z.string(), blocks]) }),
    toolUseResult: z
      .object({ agentId: z.string(), status: z.string().nullish() })
      .optional()
      .catch(undefined),
  })
  .transform((row): Row => {
    const { content } = row.message;
    const text =
      typeof content === 'string'
        ? content
        : content.flatMap((block) => (block.type === 'text' ? (block.text ?? '') : [])).join('');
    const told = row.toolUseResult;
    const agent = told?.status === 'teammate_spawned' ? undefined : told?.agentId;
    return {
      kind: 'user',
      ...placeOf(row),
      isMeta: row.isMeta === true,
      text,
      results: toolResultsIn(content),
      agent,
    };
  });

const cutRow = z.object(placed).transform((row): Row => ({ kind: 'cut', ...placeOf(row) }));

/** The ways in which a session goes on from another and so holds a copy of its calls. */
const GOES_ON = ['fork', 'branch', 'resume'] as const;
const COPYING: ReadonlySet<string> = new Set(GOES_ON);

const origin = z
  .object({
    id: platformName.nullable(),
    // The other ways copy no call. A way that is not known here might.
    via: z.enum([...GOES_ON, 'clear', 'compact', 'launch', 'subprocess']),
  })
  .transform(({ id, via }) => ({ id, via, isCopied: COPYING.has(via) }));

/** A session that another comes from, and how. */
export type Origin = z.output<typeof origin>;

const derivedRow = z
  .object({ sessions: z.array(origin) })
  .transform(({ sessions }): Row => ({ kind: 'derived', origins: sessions }))
  .catch({ kind: 'derived', origins: undefined });

const READERS = new Map<string, z.ZodType<Row>>([
  ['assistant', assistantRow],
  ['user', userRow],
  ['system compact_boundary', cutRow],
  ['derived-from', derivedRow],
]);

const rowKind = z.object({ type: z.string().optional(), subtype: z.string().optional() });

/** The row of a line; none where it cannot be read. */
function readRow(value: unknown): Row | undefined {
  const named = rowKind.safeParse(value);
  if (!named.success) {
    return undefined;
  }
  const { type = '', subtype } = named.data;
  const reader = READERS.get(type === 'system' ? `${type} ${subtype ?? ''}` : type);
  return reader === undefined ? OTHER : reader.safeParse(value).data;
}

/** The rows of a file, and the places of those that could not be read. */
export interface RowsRead<T> {
  readonly rows: readonly T[];
  /** Each a file's name and the number of the row in it. */
  readonly unreadable: readonly string[];
}

/**
 * Read each row of a file. A row that cannot be read is named by its place and never shown.
 *
 * @param read - Gives a row, or none where the value is not one.
 * @returns The rows, or which file could not be read.
 */
export async function readRows<T>(
  fs: SkillUseFileSystem,
  file: string,
  read: (value: unknown, number: number, line: string) => T | undefined,
): Promise<Result<RowsRead<T>, string>> {
  const name = path.basename(file);
  const rows: T[] = [];
  const unreadable: string[] = [];
  let number = 0;
  try {
    for await (const line of fs.readLines(file)) {
      number += 1;
      const row = line.trim() === '' ? 'blank' : read(parseJsonLine(line), number, line);
      if (row === undefined) {
        unreadable.push(`${name} row ${String(number)}`);
      } else if (row !== 'blank') {
        rows.push(row);
      }
    }
  } catch (error) {
    const code = error instanceof Error ? errorCodeOf(error) : undefined;
    return err(`${name} could not be read after row ${String(number)} (${code ?? 'no code'}).`);
  }
  return ok({ rows, unreadable });
}

/** Read a transcript. */
export async function readTranscript(
  fs: SkillUseFileSystem,
  file: string,
): Promise<Result<RowsRead<Row>, string>> {
  return readRows(fs, file, readRow);
}

/**
 * Read the transcript that is counted. A line that is no JSON and names the row that tells of the
 * earlier sessions is taken for that row, not to be read: calls that were copied could not be told.
 */
export async function readMainTranscript(
  fs: SkillUseFileSystem,
  file: string,
): Promise<Result<RowsRead<Row>, string>> {
  return readRows(fs, file, (value, _number, line) =>
    value === undefined && line.includes('"derived-from"')
      ? { kind: 'derived', origins: undefined }
      : readRow(value),
  );
}

/**
 * The rows of a transcript that are its own: those that no earlier transcript has, by their `uuid`
 * or, for a call, by its key. All rows of a call go together.
 */
export function ownRows(rows: readonly Row[], earlier: readonly Row[]): readonly Row[] {
  const uuids = new Set(earlier.map((row) => ('uuid' in row ? row.uuid : undefined)));
  const isIn = (row: Row): boolean => 'uuid' in row && uuids.has(row.uuid);
  const calls = [...earlier, ...rows.filter(isIn)].filter((row) => row.kind === 'call');
  const keys = new Set(calls.map(({ key }) => key));
  return rows.filter((row) => !isIn(row) && !(row.kind === 'call' && keys.has(row.key)));
}

/**
 * The rows of an agent's file that are of one session, and whether another session wrote its brief.
 * A row that names no session is of the one whose folder holds the file, its home.
 */
export function rowsOfSession(
  rows: readonly Row[],
  home: string,
  session: string,
): { readonly rows: readonly Row[]; readonly isBriefElsewhere: boolean } {
  const isHere = (row: Row): boolean => 'uuid' in row && (row.session ?? home) === session;
  const brief = rows.find(isBrief);
  return { rows: rows.filter(isHere), isBriefElsewhere: brief !== undefined && !isHere(brief) };
}
