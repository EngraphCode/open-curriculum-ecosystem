import { describe, expect, it } from 'vitest';

import { sessionIdPrefix } from '../../src/collaboration-state/identity';
import { runSessionTitleHook, type SessionTitleHookIo } from '../../src/claude/session-title';
import { sessionTitleErrorLine } from '../../src/claude/session-title-error-line';
import { deriveIdentity } from '../../src/core/agent-identity';

const SESSION_ID = '22e83599-a627-4427-b23c-fe6ce046e859';
const NAME = `${deriveIdentity(SESSION_ID).displayName} (${sessionIdPrefix(SESSION_ID)})`;
const SECRET = 'made-up-secret-7f3a9c';
const NOW = '2000-01-01T00:00:00.000Z';

interface Run {
  readonly written: string[];
  readonly logged: string[];
}

function run(overrides: Partial<SessionTitleHookIo> & { readonly payload?: object }): Run {
  const written: string[] = [];
  const logged: string[] = [];
  runSessionTitleHook({
    readStdin: () => JSON.stringify(overrides.payload),
    environment: {},
    write: (text) => {
      written.push(text);
    },
    logError: (line) => {
      logged.push(line);
    },
    nowIso: () => NOW,
    ...overrides,
  });
  return { written, logged };
}

function prompt(extra: object = {}): object {
  return {
    session_id: SESSION_ID,
    hook_event_name: 'UserPromptSubmit',
    prompt: `my password is ${SECRET}`,
    ...extra,
  };
}

function titleOutput(sessionTitle: string): string {
  const hookSpecificOutput = { hookEventName: 'UserPromptSubmit', sessionTitle };
  return `${JSON.stringify({ hookSpecificOutput })}\n`;
}

describe('the title a prompt sets', () => {
  it('is the name and prefix alone for a session with no role', () => {
    expect(run({ payload: prompt() })).toStrictEqual({
      written: [titleOutput(NAME)],
      logged: [],
    });
  });

  it.each([
    ['coordinator', 'Coordinator'],
    ['lead-coordinator', 'Lead Coordinator'],
    ['implementer', 'implementer'],
  ])('adds the role of agent type %s as %s', (agentType, role) => {
    expect(run({ payload: prompt({ agent_type: agentType }) }).written).toStrictEqual([
      titleOutput(`${NAME} - ${role}`),
    ]);
  });

  it('replaces a title that stands there', () => {
    expect(run({ payload: prompt({ session_title: 'typed by a person' }) }).written).toStrictEqual([
      titleOutput(NAME),
    ]);
  });

  it('writes nothing when the title already stands', () => {
    expect(run({ payload: prompt({ session_title: NAME }) })).toStrictEqual({
      written: [],
      logged: [],
    });
  });
});

function thrower(): never {
  throw new TypeError(`failed on ${SECRET}`);
}

describe('a message is never kept, logged or printed', () => {
  const failures: readonly [string, Partial<SessionTitleHookIo>][] = [
    ['input that is not JSON', { readStdin: () => `{ "prompt": "${SECRET}" ` }],
    ['input with no session id', { readStdin: () => JSON.stringify({ prompt: SECRET }) }],
    ['input that cannot be read', { readStdin: thrower }],
    ['a title that cannot be written', { write: thrower }],
  ];

  it('not on the good path', () => {
    const { written, logged } = run({ payload: prompt() });

    expect([...written, ...logged].join('')).not.toContain(SECRET);
  });

  it.each(failures)('not for %s, which is logged without it', (_case, io) => {
    const { written, logged } = run({ payload: prompt(), ...io });

    expect(logged).toHaveLength(1);
    expect([...written, ...logged].join('')).not.toContain(SECRET);
  });

  it('not in an error line, whatever the error carries', () => {
    const error = new Error(SECRET);
    error.name = SECRET;
    Object.assign(error, { code: SECRET });

    expect(sessionTitleErrorLine(NOW, 'adapter not loaded', error)).toBe(
      `[${NOW}] session-title: adapter not loaded (unknown)\n`,
    );
  });

  it('names the kind of a known error', () => {
    const error = Object.assign(new TypeError(SECRET), { code: 'ERR_MODULE_NOT_FOUND' });

    expect(sessionTitleErrorLine(NOW, 'adapter not loaded', error)).toBe(
      `[${NOW}] session-title: adapter not loaded (TypeError ERR_MODULE_NOT_FOUND)\n`,
    );
  });
});
