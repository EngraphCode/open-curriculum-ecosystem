/**
 * The words that a Claude Code session is given after a compaction, which lead
 * it back to its role's page and to the regrounding steps.
 *
 * @remarks
 * A summary keeps the work and loses the limits of the role, so a session goes
 * on without them. The words name the pages and repeat no rule of theirs, so
 * that there is no second copy to drift. The role's template is read from the
 * agent file, which already names it, so there is no second list either.
 *
 * `agent_type` comes from outside: only a plain agent name is ever made part of
 * a path. Whatever cannot be read or used gives the words for a session that
 * may have no role, or none at all, and never a failure.
 *
 * @packageDocumentation
 */

import { isPlainObject } from '../core/json-narrowing.js';

/** The text of the file at a path, or `undefined` where there is none to read. */
export type ReadTextFile = (absolutePath: string) => string | undefined;

/** What the words rest on. */
interface AfterCompactionInput {
  /** Raw JSON text that Claude Code passes to the `SessionStart` hook. */
  readonly stdinText: string;
  /** The project's folder, from which every page is named. */
  readonly projectRoot: string | undefined;
  readonly readTextFile: ReadTextFile;
}

/** The fields of the hook's input that are read. */
interface CompactionFields {
  readonly source?: unknown;
  readonly agent_type?: unknown;
  readonly agent_id?: unknown;
}

/** A plain agent name, which cannot lead out of the agents folder. */
const PLAIN_AGENT_NAME = /^[A-Za-z0-9-]+$/u;

/** A template's path, as an agent file names it. */
const TEMPLATE_PATH = /\.agent\/sub-agents\/templates\/[A-Za-z0-9-]+\.md/u;

const REGROUNDING_PATH = '.agent/skills/start-right/references/regrounding.md';

/**
 * The words for a session whose compaction has just landed. `undefined` on every
 * other start, for a subagent, and where the project's folder is not given.
 */
export function afterCompactionContext(input: AfterCompactionInput): string | undefined {
  const { projectRoot, readTextFile } = input;
  const fields = parseFields(input.stdinText);
  // Any `agent_id`, a blank one too, counts as a subagent's, as in the guard on protected files.
  if (fields?.source !== 'compact' || fields.agent_id !== undefined || projectRoot === undefined) {
    return undefined;
  }
  const regrounding = `${projectRoot}/${REGROUNDING_PATH}`;
  const template = templateFor(fields.agent_type, projectRoot, readTextFile);
  const role =
    template === undefined
      ? 'Identify your agent role, if you have one, and read its definition again, whole, before anything else.'
      : `Identify your agent role, and read its definition again, whole, before anything else: \`${template}\`.`;
  return `[After a compaction] ${role} Then, unless it says otherwise, take the four first steps in \`${regrounding}\`. If the human engineer had stopped you, stay stopped.`;
}

/** The path of the role's template, where its agent file names one that is there. */
function templateFor(
  agentType: unknown,
  projectRoot: string,
  readTextFile: ReadTextFile,
): string | undefined {
  if (typeof agentType !== 'string' || !PLAIN_AGENT_NAME.test(agentType)) {
    return undefined;
  }
  const agentFile = readTextFile(`${projectRoot}/.claude/agents/${agentType}.md`);
  const named = agentFile === undefined ? undefined : TEMPLATE_PATH.exec(agentFile)?.[0];
  if (named === undefined) {
    return undefined;
  }
  const template = `${projectRoot}/${named}`;
  return readTextFile(template) === undefined ? undefined : template;
}

function parseFields(stdinText: string): CompactionFields | undefined {
  try {
    const parsed: unknown = JSON.parse(stdinText);
    return isCompactionFields(parsed) ? parsed : undefined;
  } catch {
    // Not JSON: there is no source to read, so this is no compaction that we know of.
    return undefined;
  }
}

function isCompactionFields(value: unknown): value is CompactionFields {
  return isPlainObject(value);
}
