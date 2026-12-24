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
import { ownRows, readTranscript, type Row } from './transcript.js';
import { platformName } from './usage.js';

/** An agent below the session, with the rows that are its own. */
export interface AgentRows {
  readonly id: string;
  readonly type: string;
  /** The workflow's run that it belongs to, where it has one. */
  readonly run: string | undefined;
  readonly rows: readonly Row[];
}

/** What the files of a session hold. */
export interface SessionRows {
  readonly id: string;
  readonly main: readonly Row[];
  readonly agents: readonly AgentRows[];
  readonly compactions: readonly Compaction[];
  /** The places of the rows that could not be read. */
  readonly unreadable: readonly string[];
}

const metaSchema = z.object({
  // A type that is no name is not printed, and does not cost the other two fields.
  agentType: platformName.nullish().catch(undefined),
  isFork: z.boolean().nullish(),
  parentAgentId: z.string().nullish(),
});

const AGENT_FILE = /^agent-([\w-]+)\.jsonl$/u;

interface AgentFile {
  readonly id: string;
  readonly folder: string;
  readonly file: string;
}

/** The agents' files in a folder and below it. A file that is a link belongs to another session. */
async function agentFiles(fs: SkillUseFileSystem, folder: string): Promise<readonly AgentFile[]> {
  const found: AgentFile[] = [];
  for (const name of (await fs.listFiles(folder)) ?? []) {
    const id = AGENT_FILE.exec(name)?.[1];
    if (id !== undefined) {
      found.push({ id, folder, file: `${folder}/${name}` });
    }
  }
  for (const name of (await fs.listDirectories(folder)) ?? []) {
    found.push(...(await agentFiles(fs, `${folder}/${name}`)));
  }
  return found;
}

/** The rows of each file, in the order given, and the places of those that could not be read. */
interface Transcripts {
  readonly files: readonly (readonly Row[])[];
  readonly unreadable: readonly string[];
}

async function readTranscripts(
  fs: SkillUseFileSystem,
  paths: readonly string[],
): Promise<Result<Transcripts, string>> {
  const files: (readonly Row[])[] = [];
  const unreadable: string[] = [];
  for (const file of paths) {
    const read = await readTranscript(fs, file);
    if (!read.ok) {
      return read;
    }
    files.push(read.value.rows);
    unreadable.push(...read.value.unreadable);
  }
  return ok({ files, unreadable });
}

/** Read the sessions that this one goes on from, or say why no figure can be given. */
async function readEarlier(
  fs: SkillUseFileSystem,
  project: string,
  id: string,
  main: readonly Row[],
): Promise<Result<Transcripts, string>> {
  const named = main.findLast((row) => row.kind === 'derived')?.earlier ?? [];
  const names = named.filter((one) => one !== id).map((one) => `${one ?? ''}.jsonl`);
  const there = new Set(await fs.listFiles(project));
  return names.every((name) => there.has(name))
    ? readTranscripts(
        fs,
        names.map((name) => `${project}/${name}`),
      )
    : err(
        'The session goes on from another, whose file is not in the folder, so the calls that were copied from it cannot be told from its own, and no figure is given.',
      );
}

async function readMeta(
  fs: SkillUseFileSystem,
  { folder, id }: AgentFile,
): Promise<z.output<typeof metaSchema>> {
  const text = await fs.readText(`${folder}/agent-${id}.meta.json`);
  return metaSchema.safeParse(parseJsonLine(text ?? '')).data ?? {};
}

const runOf = (folder: string): string | undefined =>
  path.basename(path.dirname(folder)) === 'workflows' ? path.basename(folder) : undefined;

/** Each agent with its rows. A fork agent's are those that whoever started it does not have. */
async function toAgents(
  fs: SkillUseFileSystem,
  files: readonly AgentFile[],
  read: Transcripts,
  main: readonly Row[],
): Promise<readonly AgentRows[]> {
  const rowsOf = new Map(files.map(({ id }, place) => [id, read.files[place] ?? []]));
  const agents: AgentRows[] = [];
  for (const file of files) {
    const { agentType, isFork, parentAgentId } = await readMeta(fs, file);
    const starter = rowsOf.get(parentAgentId ?? '') ?? main;
    agents.push({
      id: file.id,
      type: agentType ?? 'type-not-known',
      run: runOf(file.folder),
      rows: ownRows(rowsOf.get(file.id) ?? [], isFork === true ? starter : []),
    });
  }
  return agents;
}

/** The whole id of the one session whose id starts as given. */
async function findSession(
  fs: SkillUseFileSystem,
  project: string,
  given: string,
): Promise<Result<string, string>> {
  const names = ((await fs.listFiles(project)) ?? []).filter(
    (name) => name.startsWith(given) && name.endsWith('.jsonl'),
  );
  const [name] = names;
  return name === undefined || names.length > 1
    ? err(`${String(names.length)} transcripts in the folder have an id that starts so.`)
    : ok(path.basename(name, '.jsonl'));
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
  const found = await findSession(fs, project, given);
  if (!found.ok) {
    return found;
  }
  const id = found.value;
  const main = await readTranscript(fs, `${project}/${id}.jsonl`);
  if (!main.ok) {
    return main;
  }
  const earlier = await readEarlier(fs, project, id, main.value.rows);
  if (!earlier.ok) {
    return earlier;
  }
  const subagents = `${project}/${id}/subagents`;
  const files = await agentFiles(fs, subagents);
  const below = await readTranscripts(
    fs,
    files.map(({ file }) => file),
  );
  if (!below.ok) {
    return below;
  }
  const compactions = await readCompactions(fs, subagents);
  if (!compactions.ok) {
    return compactions;
  }
  const parts = [main.value, earlier.value, below.value, compactions.value];
  return ok({
    id,
    main: ownRows(main.value.rows, earlier.value.files.flat()),
    agents: await toAgents(fs, files, below.value, main.value.rows),
    compactions: compactions.value.rows,
    unreadable: parts.flatMap(({ unreadable }) => unreadable),
  });
}
