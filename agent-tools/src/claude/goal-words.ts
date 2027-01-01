/**
 * The words that tell the Lead Coordinator's session, at each start and after each compaction, where the
 * current goal stands.
 *
 * @remarks
 * A summary keeps the work and loses why it was begun, so this is said again before anything else is
 * done. Every other session, and every agent inside one, is told nothing.
 *
 * @packageDocumentation
 */

import { isPlainObject } from '../core/json-narrowing.js';
import { parseJsonLine } from '../core/parse-json-line.js';

const LEAD = 'lead-coordinator';

const WORDS =
  "[The current goal] The current goal is a view of the plans: one path from the vision to the live delivery plan. No goal stands outside the plans. Open that path, which the project's own records name, before you start work.";

/** The fields of the hook's input that are read. */
interface AgentFields {
  readonly agent_type?: unknown;
  readonly agent_id?: unknown;
}

/**
 * The words for the Lead's session, or `undefined` for any other.
 *
 * @param stdinText - Raw JSON text that Claude Code passes to the `SessionStart` hook.
 */
export function goalWords(stdinText: string): string | undefined {
  const fields = parseJsonLine(stdinText);
  const agent = isAgentFields(fields) ? fields : {};
  return agent.agent_type === LEAD && agent.agent_id === undefined ? WORDS : undefined;
}

function isAgentFields(value: unknown): value is AgentFields {
  return isPlainObject(value);
}
