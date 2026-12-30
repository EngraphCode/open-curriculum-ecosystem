/**
 * The title of a Claude Code session: `<name> (<prefix>)`, with ` - <role>`
 * where the session was started as an agent.
 *
 * @remarks
 * Run by a `UserPromptSubmit` hook. It is set at a prompt and not at
 * `SessionStart`: in Claude Code 2.1.358, run with `-p`, a new session's title
 * set at `SessionStart` did not become the name that other sessions see and
 * message, and one set at a prompt did. The title does not change once set, so a
 * message to it keeps arriving.
 *
 * The hook's input holds the message that was sent. Nothing of it is kept, logged
 * or printed: of the input only the session id, the title and the agent type are
 * read. A failure is logged in fixed words: an error's message, name and code can
 * all carry the input, so nothing that came with it is logged.
 *
 * @packageDocumentation
 */

import { isPlainObject } from '../core/json-narrowing.js';
import {
  type ClaudeSessionIdentityHookEnvironment,
  resolveSessionIdentity,
} from './session-identity-hook.js';
import { printable } from './statusline-printable.js';

/** Agent types whose role is not written as the type stands. */
const ROLE_WORDS: ReadonlyMap<string, string> = new Map([
  ['coordinator', 'Coordinator'],
  ['goal-alignment-reporter', 'Goal Alignment Reporter'],
  ['lead-coordinator', 'Lead Coordinator'],
]);

/** An agent type that may stand as a role in a title: a short run of plain characters. */
const ROLE_TYPE = /^[A-Za-z0-9:_-]{1,64}$/u;

/** What failed, in fixed words. */
type SessionTitleFailure = 'input not read' | 'input not usable' | 'title not set';

/** What the hook reads and writes, passed in so that tests need only values. */
export interface SessionTitleHookIo {
  readonly readStdin: () => string;
  readonly environment: ClaudeSessionIdentityHookEnvironment;
  readonly write: (text: string) => void;
  readonly logError: (line: string) => void;
  readonly nowIso: () => string;
}

/** The fields of the hook's input that are read. */
interface PromptFields {
  readonly session_title?: unknown;
  readonly agent_type?: unknown;
}

/**
 * Set the session's title where it is not already what it should be. A failure is
 * logged and nothing is written, so the prompt goes on as it was.
 */
export function runSessionTitleHook(io: SessionTitleHookIo): void {
  const fail = (failure: SessionTitleFailure) => {
    io.logError(`[${io.nowIso()}] session-title: ${failure}\n`);
  };
  let stdinText: string;
  try {
    stdinText = io.readStdin();
  } catch {
    fail('input not read');
    return;
  }
  try {
    const fields = parseFields(stdinText);
    const identity = resolveSessionIdentity({ stdinText, environment: io.environment });
    if (fields === undefined || identity === undefined) {
      fail('input not usable');
      return;
    }
    const title = titleFor(`${identity.displayName} (${identity.prefix})`, fields.agent_type);
    if (fields.session_title !== title) {
      const hookSpecificOutput = { hookEventName: 'UserPromptSubmit', sessionTitle: title };
      io.write(`${JSON.stringify({ hookSpecificOutput })}\n`);
    }
  } catch {
    fail('title not set');
  }
}

function titleFor(name: string, agentType: unknown): string {
  if (typeof agentType !== 'string' || !ROLE_TYPE.test(agentType)) {
    return printable(name);
  }
  return printable(`${name} - ${ROLE_WORDS.get(agentType) ?? agentType}`);
}

function parseFields(stdinText: string): PromptFields | undefined {
  try {
    const parsed: unknown = JSON.parse(stdinText);
    return isPromptFields(parsed) ? parsed : undefined;
  } catch {
    // The parser's own message quotes the input, so it goes nowhere.
    return undefined;
  }
}

function isPromptFields(value: unknown): value is PromptFields {
  return isPlainObject(value);
}
