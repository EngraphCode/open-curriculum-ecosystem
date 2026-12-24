/**
 * The compaction calls of a session, which the platform keeps in a file of their own.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import type { SkillUseFileSystem } from '../skill-use/file-system.js';
import { readRows, type RowsRead } from './transcript.js';
import { platformName, time, usage, usedBy, type Used } from './usage.js';

/** A compaction call. */
export interface Compaction {
  readonly at: string;
  /** An agent's id, or `main`; none where the call names nobody. */
  readonly owner: string | undefined;
  /** None where the record gives no usage, as for a call that was broken off. */
  readonly used: Used | undefined;
}

const sentSchema = z.object({
  model: platformName,
  from: z.object({ runs: z.array(z.object({ agentId: z.string().nullish() })) }).nullish(),
});

const recordRow = z.object({
  uuid: z.string(),
  parentUuid: z.string().nullish(),
  timestamp: time,
  attachment: z
    .object({
      sent: sentSchema.optional(),
      came: z.object({ requestId: z.string().nullish(), usage: usage.nullish() }).optional(),
    })
    .nullish(),
});
type RecordRow = z.output<typeof recordRow> & { readonly number: number };

function readRecordRow(value: unknown, number: number): RecordRow | undefined {
  const row = recordRow.safeParse(value).data;
  return row && { ...row, number };
}

/** The answer of a call stands one or two steps after what was sent. */
function sentFor(
  row: RecordRow,
  rows: ReadonlyMap<string, RecordRow>,
  steps = 3,
): z.output<typeof sentSchema> | undefined {
  const parent = rows.get(row.parentUuid ?? '');
  return parent === undefined || steps === 0
    ? undefined
    : (parent.attachment?.sent ?? sentFor(parent, rows, steps - 1));
}

function ownerOf({ from }: z.output<typeof sentSchema>): string | undefined {
  const run = from?.runs.find(({ agentId }) => agentId !== 'model-calls');
  return run === undefined ? undefined : (run.agentId ?? 'main');
}

/** The calls of a record, each once by its request where it names one. An answer to nothing sent is not readable. */
function callsOf({ rows, unreadable }: RowsRead<RecordRow>, name: string): RowsRead<Compaction> {
  const byUuid = new Map(rows.map((row) => [row.uuid, row]));
  const calls = new Map<string, Compaction>();
  const unmatched: string[] = [];
  for (const row of rows) {
    const came = row.attachment?.came;
    if (came === undefined) {
      continue;
    }
    const sent = sentFor(row, byUuid);
    if (sent === undefined) {
      unmatched.push(`${name} row ${String(row.number)}`);
      continue;
    }
    const key = came.requestId ?? row.uuid;
    const used = usedBy(sent.model, came.usage) ?? calls.get(key)?.used;
    calls.set(key, { at: row.timestamp, owner: ownerOf(sent), used });
  }
  return { rows: [...calls.values()], unreadable: [...unreadable, ...unmatched] };
}

/** Read the compaction calls of a session. */
export async function readCompactions(
  fs: SkillUseFileSystem,
  subagents: string,
): Promise<Result<RowsRead<Compaction>, string>> {
  const folder = `${subagents}/model-calls`;
  const name = 'calls.jsonl.record';
  if ((await fs.listFiles(folder))?.includes(name) !== true) {
    return ok({ rows: [], unreadable: [] });
  }
  const read = await readRows(fs, `${folder}/${name}`, readRecordRow);
  return read.ok ? ok(callsOf(read.value, name)) : read;
}
