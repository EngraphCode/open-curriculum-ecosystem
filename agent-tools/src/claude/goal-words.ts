/**
 * The words that tell the Lead Coordinator's session, at each start and after each compaction, which goal
 * is in hand, by which plan, and which drift waits for an answer.
 *
 * @remarks
 * A summary keeps the work and loses why it was begun, so the goal is said again before anything else is
 * done. Every other session, and every agent inside one, is told nothing.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { isPlainObject } from '../core/json-narrowing.js';
import { parseJsonLine } from '../core/parse-json-line.js';
import type { ReadTextFile } from './after-compaction.js';
import { goalInHandWords } from './goal-gate/commands.js';
import { parseGoal } from './goal-gate/goal-in-hand.js';
import { GOAL_FILE } from './goal-gate/index-of-files.js';
import { SET_COMMAND } from './goal-gate/refusals.js';

const LEAD = 'lead-coordinator';

/** What the words rest on. */
interface GoalWordsInput {
  /** Raw JSON text that Claude Code passes to the `SessionStart` hook. */
  readonly stdinText: string;
  readonly sessionId: string;
  readonly projectRoot: string | undefined;
  readonly readTextFile: ReadTextFile;
}

/** The fields of the hook's input that are read. */
interface AgentFields {
  readonly agent_type?: unknown;
  readonly agent_id?: unknown;
}

/** The words for the Lead's session, or `undefined` for any other and where the folder is not given. */
export function goalWords(input: GoalWordsInput): string | undefined {
  const { stdinText, sessionId, projectRoot, readTextFile } = input;
  const fields = parseJsonLine(stdinText);
  const agent = isAgentFields(fields) ? fields : {};
  if (projectRoot === undefined || agent.agent_id !== undefined) {
    return undefined;
  }
  const setBy = sessionOfGoal(readTextFile(posix.join(projectRoot, GOAL_FILE)));
  const isItsOwn = isSetBy(setBy, sessionId);
  if (!isItsOwn && agent.agent_type !== LEAD) {
    return undefined;
  }
  const words = `[The goal in hand] ${goalInHandWords(projectRoot, { readText: readTextFile })}`;
  return setBy === undefined || isItsOwn
    ? words
    : `${words}\nIt was set by the session ${setBy}. Once you hold the seat, set it for your own: ${SET_COMMAND}`;
}

/** The session that set the goal in hand, or `undefined` where there is no goal that can be read. */
function sessionOfGoal(text: string | undefined): string | undefined {
  const goal = parseGoal(text);
  return goal.ok ? goal.value?.session : undefined;
}

function isSetBy(session: string | undefined, sessionId: string): boolean {
  return session !== undefined && sessionId.startsWith(session);
}

function isAgentFields(value: unknown): value is AgentFields {
  return isPlainObject(value);
}
