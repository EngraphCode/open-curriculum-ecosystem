/**
 * Find and read the files of one session in a folder of the platform's `projects/`.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../core/parse-json-line.js';
import type { SkillUseFileSystem } from '../skill-use/file-system.js';
import { readCompactions, type Compaction } from './compactions.js';
import { claimsOn, originsOf } from './origins.js';
import {
  ownRows,
  readMainTranscript,
  readTranscript,
  rowsOfSession,
  type Origin,
  type Row,
  type RowsRead,
} from './transcript.js';
import { platformName } from './usage.js';

/** An agent below the session, with the rows that are its own and this session's. */
export interface AgentRows {
  readonly id: string;
  readonly type: string;
  /** The workflow's run that it belongs to, where it has one. */
  readonly run: string | undefined;
  /** The session whose folder holds its file. */
  readonly home: string;
  /** Whether another session wrote its brief, as where this one carried it on. */
  readonly isBriefElsewhere: boolean;
  readonly rows: readonly Row[];
}

/** What the files of a session hold. */
export interface SessionRows {
  readonly id: string;
  readonly main: readonly Row[];
  readonly agents: readonly AgentRows[];
  readonly compactions: readonly Compaction[];
  /** The ids of all agents that have a file. */
  readonly filed: ReadonlySet<string>;
  /** The sessions that it says it comes from. */
  readonly origins: readonly Origin[];
  /** The sessions that say that it goes on from them, where it does not name them. */
  readonly claimedBy: readonly string[];
  /** Whether a row could not be read in a transcript that calls were copied from. */
  readonly isCopyUnsure: boolean;
  /** The rows of calls in its agents' files that belong to other sessions. */
  readonly elsewhere: readonly Extract<Row, { kind: 'call' }>[];
  /** The places of the rows that could not be read. */
  readonly unreadable: readonly string[];
}

const metaSchema = z.object({
  // Any value, since a type that is no name does not cost the other two fields.
  agentType: z.unknown().optional(),
  isFork: z.boolean().nullish(),
  parentAgentId: z.string().nullish(),
});

const AGENT_FILE = /^agent-([\w-]+)\.jsonl$/u;

interface AgentFile {
  readonly id: string;
  /** The session whose folder holds it. */
  readonly session: string;
  readonly folder: string;
  readonly file: string;
}

/** The agents' files in a folder and below it. A link stands for a file of an earlier session. */
async function agentFiles(
  fs: SkillUseFileSystem,
  session: string,
  folder: string,
): Promise<readonly AgentFile[]> {
  const found: AgentFile[] = [];
  for (const name of (await fs.listFiles(folder)) ?? []) {
    const id = AGENT_FILE.exec(name)?.[1];
    if (id !== undefined) {
      found.push({ id, session, folder, file: `${folder}/${name}` });
    }
  }
  for (const name of (await fs.listDirectories(folder)) ?? []) {
    found.push(...(await agentFiles(fs, session, `${folder}/${name}`)));
  }
  return found;
}

async function readTranscripts(
  fs: SkillUseFileSystem,
  paths: readonly string[],
): Promise<Result<readonly RowsRead<Row>[], string>> {
  const files: RowsRead<Row>[] = [];
  for (const file of paths) {
    const read = await readTranscript(fs, file);
    if (!read.ok) {
      return read;
    }
    files.push(read.value);
  }
  return ok(files);
}

async function readMeta(
  fs: SkillUseFileSystem,
  { folder, id }: AgentFile,
): Promise<z.output<typeof metaSchema>> {
  const text = await fs.readText(`${folder}/agent-${id}.meta.json`);
  return metaSchema.safeParse(parseJsonLine(text ?? '')).data ?? {};
}

const runOf = (folder: string): string | undefined =>
  path.basename(path.dirname(folder)) === 'workflows'
    ? (platformName.safeParse(path.basename(folder)).data ?? 'name-not-known')
    : undefined;

type AgentRead = AgentFile & Pick<RowsRead<Row>, 'rows'>;

/**
 * Each agent with its rows of one session. An agent that a later session carries on writes into the
 * earlier session's file, so a row belongs to the session that it names, and one that names none to
 * the session whose folder holds the file. A fork agent's rows are those that whoever started it
 * does not have.
 */
async function toAgents(
  fs: SkillUseFileSystem,
  session: string,
  files: readonly AgentRead[],
  main: readonly Row[],
): Promise<readonly AgentRows[]> {
  const rowsOf = new Map(files.map(({ id, rows }) => [id, rows]));
  const agents: AgentRows[] = [];
  for (const file of files) {
    const { agentType, isFork, parentAgentId } = await readMeta(fs, file);
    const starter = rowsOf.get(parentAgentId ?? '') ?? main;
    const own = ownRows(file.rows, isFork === true ? starter : []);
    const { rows, isBriefElsewhere } = rowsOfSession(own, file.session, session);
    if (rows.length > 0 || file.session === session) {
      agents.push({
        id: file.id,
        type: platformName.safeParse(agentType).data ?? 'type-not-known',
        run: runOf(file.folder),
        home: file.session,
        isBriefElsewhere,
        rows,
      });
    }
  }
  return agents;
}

/** The ids of the sessions that have a transcript in the folder. */
async function sessionsIn(fs: SkillUseFileSystem, project: string): Promise<readonly string[]> {
  return ((await fs.listFiles(project)) ?? [])
    .filter((name) => name.endsWith('.jsonl') && platformName.safeParse(name).success)
    .map((name) => path.basename(name, '.jsonl'));
}

/**
 * Read a session.
 *
 * @param project - The folder that holds the session's transcript.
 * @param given - The session's id, or the start of it.
 * @returns What its files hold, or why no figure can be given.
 */
export async function readSession(
  fs: SkillUseFileSystem,
  project: string,
  given: string,
): Promise<Result<SessionRows, string>> {
  const sessions = await sessionsIn(fs, project);
  const matches = sessions.filter((session) => session.startsWith(given));
  const [id] = matches;
  if (id === undefined || matches.length > 1) {
    return err(`${String(matches.length)} transcripts in the folder have an id that starts so.`);
  }
  const main = await readMainTranscript(fs, `${project}/${id}.jsonl`);
  if (!main.ok) {
    return main;
  }
  const origins = originsOf(id, main.value.rows, sessions);
  if (!origins.ok) {
    return origins;
  }
  const named = new Set([id, ...origins.value.map((origin) => origin.id)]);
  const others = sessions.filter((session) => !named.has(session));
  const below = await readBelow(fs, project, id, main.value, origins.value);
  return below.ok
    ? ok({
        ...below.value,
        id,
        origins: origins.value,
        claimedBy: await claimsOn(fs, project, id, others),
      })
    : below;
}

/** Read what stands below the main transcript, and tell the session's own rows from others'. */
async function readBelow(
  fs: SkillUseFileSystem,
  project: string,
  id: string,
  main: RowsRead<Row>,
  origins: readonly Origin[],
): Promise<Result<Omit<SessionRows, 'id' | 'origins' | 'claimedBy'>, string>> {
  const idsOf = (some: readonly Origin[]): readonly string[] => [
    ...new Set(some.flatMap((origin) => origin.id ?? [])),
  ];
  const copied = idsOf(origins.filter(({ isCopied }) => isCopied));
  const files: AgentFile[] = [];
  for (const session of [...idsOf(origins), id]) {
    files.push(...(await agentFiles(fs, session, `${project}/${session}/subagents`)));
  }
  const read = await readTranscripts(fs, [
    ...copied.map((session) => `${project}/${session}.jsonl`),
    ...files.map(({ file }) => file),
  ]);
  if (!read.ok) {
    return read;
  }
  const compactions = await readCompactions(fs, `${project}/${id}/subagents`);
  if (!compactions.ok) {
    return compactions;
  }
  const earlier = read.value.slice(0, copied.length).flatMap(({ rows }) => rows);
  const below = files.map((file, place) => ({
    ...file,
    rows: read.value[copied.length + place]?.rows ?? [],
  }));
  return ok({
    main: ownRows(main.rows, earlier),
    agents: await toAgents(fs, id, below, main.rows),
    compactions: compactions.value.rows,
    filed: new Set(files.map((file) => file.id)),
    elsewhere: below
      .filter(({ session }) => session === id)
      .flatMap(({ rows }) => rows)
      .filter((row) => row.kind === 'call')
      .filter(({ session }) => session !== undefined && session !== id),
    isCopyUnsure: read.value.slice(0, copied.length).some((file) => file.unreadable.length > 0),
    unreadable: [main, ...read.value, compactions.value].flatMap(({ unreadable }) => unreadable),
  });
}
