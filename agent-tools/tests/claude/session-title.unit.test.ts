import { describe, expect, it } from 'vitest';

import { sessionIdPrefix } from '../../src/collaboration-state/identity';
import { runSessionTitleHook, type SessionTitleHookIo } from '../../src/claude/session-title';
import { deriveIdentity } from '../../src/core/agent-identity';

const SESSION_ID = '22e83599-a627-4427-b23c-fe6ce046e859';
const NAME = `${deriveIdentity(SESSION_ID).displayName} (${sessionIdPrefix(SESSION_ID)})`;
/** Short enough for the parser to quote it whole. */
const SECRET = 'made-up-7f3a9c';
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
    ['goal-alignment-reporter', 'Goal Alignment Reporter'],
    ['implementer', 'implementer'],
  ])('adds the role of agent type %s as %s', (agentType, role) => {
    expect(run({ payload: prompt({ agent_type: agentType }) }).written).toStrictEqual([
      titleOutput(`${NAME} - ${role}`),
    ]);
  });

  it.each([
    ['holds a space', 'Lead Coordinator of Everything'],
    ['holds control characters', 'implementer\u001b[31m\u202e'],
    ['is long', 'a'.repeat(65)],
  ])('drops an agent type that %s', (_case, agentType) => {
    expect(run({ payload: prompt({ agent_type: agentType }) }).written).toStrictEqual([
      titleOutput(NAME),
    ]);
  });

  it('keeps an agent type of a plugin, which holds a colon', () => {
    expect(run({ payload: prompt({ agent_type: 'vercel:ai-architect' }) }).written).toStrictEqual([
      titleOutput(`${NAME} - vercel:ai-architect`),
    ]);
  });

  it('takes control characters out of the whole title', () => {
    const environment = { PRACTICE_AGENT_IDENTITY_OVERRIDE: 'Quiet\u001b\u202eLantern' };

    expect(run({ payload: prompt(), environment }).written).toStrictEqual([
      titleOutput(`QuietLantern (${sessionIdPrefix(SESSION_ID)})`),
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
  const failures: readonly [string, Partial<SessionTitleHookIo>, string][] = [
    ['input that is not JSON', { readStdin: () => `{ "prompt": "${SECRET}" ` }, 'input not usable'],
    ['input that the parser quotes', { readStdin: () => SECRET }, 'input not usable'],
    [
      'input with no session id',
      { readStdin: () => JSON.stringify({ prompt: SECRET }) },
      'input not usable',
    ],
    ['input that cannot be read', { readStdin: thrower }, 'input not read'],
    ['a title that cannot be written', { write: thrower }, 'title not set'],
  ];

  it('has a parser message that quotes the input, so the case for it can tell', () => {
    expect(() => {
      JSON.parse(SECRET);
    }).toThrow(SECRET);
  });

  it('not on the good path', () => {
    const { written, logged } = run({ payload: prompt() });

    expect([...written, ...logged].join('')).not.toContain(SECRET);
  });

  it.each(failures)('not for %s, which logs one fixed line', (_case, io, failure) => {
    expect(run({ payload: prompt(), ...io })).toStrictEqual({
      written: [],
      logged: [`[${NOW}] session-title: ${failure}\n`],
    });
  });
});
