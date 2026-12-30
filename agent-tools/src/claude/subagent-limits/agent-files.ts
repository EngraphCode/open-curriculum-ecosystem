/**
 * The files that the host keeps of a session's subagents, and what stands beside each transcript.
 *
 * @remarks
 * The file beside a transcript also holds `finished` and `stoppedByUser`. Neither is read. `finished`
 * stands as well on an agent that only waits for its own background work. `stoppedByUser` has no time,
 * and nobody has seen whether a new start clears it: read as an end, it could hide an agent that hangs.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import type { CheckPorts } from '../alignment-check/ports.js';

/** What the host noted of an agent when it was started. Each part may be missing. */
const metaSchema = z.object({
  agentType: z.string().optional().catch(undefined),
  /** What whoever started it called its job. */
  description: z.string().optional().catch(undefined),
  /** The subagent that started it; absent where the main session did. */
  parentAgentId: z.string().optional().catch(undefined),
  /** The call that started it. */
  toolUseId: z.string().optional().catch(undefined),
});

/** What the host noted of an agent. */
export type AgentMeta = Partial<z.output<typeof metaSchema>>;

/** An agent's transcript, straight in the folder: the agents of a workflow lie deeper, and do not count. */
const AGENT_FILE = /^agent-([\w-]+)\.jsonl$/u;

/** The folder of a session's subagents, by the whole path of the session's own transcript. */
export function agentFolderOf(transcript: string): string {
  return `${transcript.replace(/\.jsonl$/u, '')}/subagents`;
}

/** The id of each agent that has a transcript in the folder. */
export function agentIdsIn(folder: string, ports: Pick<CheckPorts, 'list'>): readonly string[] {
  return ports.list(folder).flatMap((name) => AGENT_FILE.exec(name)?.[1] ?? []);
}

/** The whole path of an agent's transcript. */
export function transcriptOf(folder: string, id: string): string {
  return `${folder}/agent-${id}.jsonl`;
}

/** Read what the host noted of an agent: nothing where there is no such file, or it cannot be read. */
export function metaOf(folder: string, id: string, ports: Pick<CheckPorts, 'readText'>): AgentMeta {
  const text = ports.readText(`${folder}/agent-${id}.meta.json`);
  return metaSchema.safeParse(parseJsonLine(text ?? '')).data ?? {};
}
